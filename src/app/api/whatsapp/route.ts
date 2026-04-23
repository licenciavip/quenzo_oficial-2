'use server';

import { NextRequest, NextResponse } from "next/server";
import { analyzeTransactionText } from "@/ai/flows/analyze-transaction-text";
import { answerFinancialQuestion } from "@/ai/flows/answer-financial-question";
import { transcribeAudioToText } from "@/ai/flows/analyze-transaction-audio";
import { db } from "@/lib/firebase";
import { collection, getDocs, doc, getDoc, setDoc, addDoc, updateDoc, query, where } from "firebase/firestore";
import { getCategoriesForUser, generateUniqueCategoryValue } from "@/lib/whatsapp-helpers";
import type { Transaction, Account, Category } from "@/types";
import { format, formatISO, startOfDay } from 'date-fns';
import { parseDateUTC } from "@/lib/utils";

const VERIFY_TOKEN = process.env.WHATSAPP_VERIFY_TOKEN;
const ACCESS_TOKEN = process.env.WHATSAPP_ACCESS_TOKEN;
const PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID;

if (!VERIFY_TOKEN || !ACCESS_TOKEN || !PHONE_NUMBER_ID) {
  console.warn("WARNING: WhatsApp environment variables are not fully configured.");
}

// ===================================
// 📦 Enviar mensajes de WhatsApp
// ===================================
async function sendWhatsAppMessage(to: string, text: string) {
  if (!ACCESS_TOKEN || !PHONE_NUMBER_ID) { console.error("FATAL: WhatsApp env vars not set."); return; }
  const url = `https://graph.facebook.com/v19.0/${PHONE_NUMBER_ID}/messages`;
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Authorization": `Bearer ${ACCESS_TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify({ messaging_product: "whatsapp", to, type: "text", text: { body: text } }),
    });
    if (!response.ok) console.error("ERROR sending WhatsApp message:", await response.json());
    else console.log(`Message sent to ${to}`);
  } catch (error) {
    console.error("ERROR sending WhatsApp message:", error);
  }
}

// ===================================
// 👂 Handler para GET (Verificación)
// ===================================
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  if (searchParams.get("hub.mode") === "subscribe" && searchParams.get("hub.verify_token") === VERIFY_TOKEN) {
    return new NextResponse(searchParams.get("hub.challenge"), { status: 200 });
  }
  return new NextResponse(null, { status: 403 });
}

// ===============================================
// 🔊 Función para transcribir audio con Whisper
// ===============================================
async function transcribeAudio(mediaId: string): Promise<string> {
  if (!ACCESS_TOKEN) throw new Error("WhatsApp Access Token is not configured.");

  const mediaUrlResponse = await fetch(`https://graph.facebook.com/v19.0/${mediaId}`, {
    headers: { "Authorization": `Bearer ${ACCESS_TOKEN}` },
  });
  if (!mediaUrlResponse.ok) throw new Error("Could not get media URL from Meta.");
  const { url: audioUrl } = await mediaUrlResponse.json();

  const audioResponse = await fetch(audioUrl, { headers: { "Authorization": `Bearer ${ACCESS_TOKEN}` } });
  if (!audioResponse.ok) throw new Error("Could not download audio file.");
  const audioBuffer = await audioResponse.arrayBuffer();
  const mimeType = audioResponse.headers.get('content-type') || 'audio/ogg';
  const audioDataUri = `data:${mimeType};base64,${Buffer.from(audioBuffer).toString('base64')}`;

  const { text } = await transcribeAudioToText({ audioDataUri });
  if (!text) throw new Error("Whisper returned no text.");
  return text;
}

const isFinancialQuestion = (text: string): boolean => {
  const keywords = ['cuánto', 'cómo voy', 'resumen', 'en qué gasto', 'cuanto', 'gasto más', 'total de'];
  return keywords.some(k => text.toLowerCase().includes(k)) || text.trim().endsWith('?');
};

async function isMessageProcessed(userId: string, messageId: string): Promise<boolean> {
  const q = query(collection(db, 'processed_whatsapp_messages'), where('user_id', '==', userId), where('message_id', '==', messageId));
  const snap = await getDocs(q);
  if (!snap.empty) return true;
  await addDoc(collection(db, 'processed_whatsapp_messages'), { user_id: userId, message_id: messageId });
  return false;
}

// ===================================
// ✍️ Handler para POST (Recibir Mensajes)
// ===================================
export async function POST(request: NextRequest) {
  let from: string | undefined;
  try {
    const body = await request.json();
    if (!body.object || !body.entry?.[0]?.changes?.[0]?.value?.messages?.[0]) {
      return new NextResponse(null, { status: 200 });
    }

    const message = body.entry[0].changes[0].value.messages[0];
    const messageId = message.id;
    from = message.from;
    if (!from) return new NextResponse(JSON.stringify({ error: "Missing 'from' field" }), { status: 400 });

    // -- Buscar usuario por número de teléfono --
    const profilesSnap = await getDocs(collection(db, 'profiles'));
    const allProfiles = profilesSnap.docs.map(d => ({ id: d.id, ...d.data() })) as any[];
    const fromDigits = from.replace(/\D/g, '');
    const foundProfile = allProfiles?.find(p => {
      if (!p.phone) return false;
      const digits = p.phone.replace(/\D/g, '');
      return digits.endsWith(fromDigits) || fromDigits.endsWith(digits);
    });

    let msg_body = "";
    if (message.type === "text") {
      msg_body = message.text.body;
    } else if (message.type === "audio") {
      try {
        await sendWhatsAppMessage(from, "🎙️ Analizando tu audio, un momento...");
        msg_body = await transcribeAudio(message.audio.id);
      } catch {
        await sendWhatsAppMessage(from, "😕 No pude entender tu audio. ¿Podrías intentarlo de nuevo o escribirlo?");
        return new NextResponse(null, { status: 200 });
      }
    } else {
      await sendWhatsAppMessage(from, "Por ahora solo puedo procesar mensajes de texto y audio.");
      return new NextResponse(null, { status: 200 });
    }

    // -- Usuario no registrado --
    if (!foundProfile) {
      const signupLink = 'https://quenzo.app/signup';
      await sendWhatsAppMessage(from, `¡Hola! Soy Quenzo 👋\n¿Quieres ayuda para llevar tus gastos desde WhatsApp?\n\nAntes de empezar, activa tu cuenta aquí:\n👉 ${signupLink}`);
      return new NextResponse(null, { status: 200 });
    }

    const userId = foundProfile.id;
    const userName = foundProfile.display_name || 'usuario';

    // -- Deduplicación --
    if (await isMessageProcessed(userId, messageId)) return new NextResponse(null, { status: 200 });

    // -- Bienvenida primera interacción --
    if (!foundProfile.last_whatsapp_message_at) {
      await sendWhatsAppMessage(from, `¡Listo ${userName}! Tu cuenta ya está activa 🎉\nEnvíame tus gastos o ingresos y los guardo 💸\nEj: "gasto 15 en comida"`);
      await updateDoc(doc(db, 'profiles', userId), { last_whatsapp_message_at: new Date().toISOString() });
      return new NextResponse(null, { status: 200 });
    }

    // -- Comando de ayuda --
    if (/^(ayuda|help|info|start|empezar|hola|buenos dias|buenos días|buenas)/i.test(msg_body)) {
      await sendWhatsAppMessage(from, `👋 *Hola ${userName}, soy Quenzo.app*\n💸 Registro tus *gastos e ingresos*\n📝 Texto • 🎤 Audio • 📸 Foto\n🗣️ Háblame natural y yo lo proceso`);
      return new NextResponse(null, { status: 200 });
    }

    // -- Pregunta financiera o registro de transacción --
    const userCategories = await getCategoriesForUser(userId);
    const accountsRef = collection(db, 'accounts');
    const qAcc = query(accountsRef, where('user_id', '==', userId));
    const accountsSnap = await getDocs(qAcc);
    const userAccounts: any[] = accountsSnap.docs.map(d => ({ id: d.id, ...d.data() }));

    if (isFinancialQuestion(msg_body)) {
      await sendWhatsAppMessage(from, "🤔 Analizando tu pregunta...");

      const txRef = collection(db, 'transactions');
      const qTx = query(txRef, where('user_id', '==', userId));
      const txSnap = await getDocs(qTx);
      const userTransactions: any[] = txSnap.docs.map(d => ({ id: d.id, ...d.data(), date: formatISO(parseDateUTC(d.data().date)) }));

      const accountBalances: Record<string, number> = {};
      userAccounts.forEach(a => { accountBalances[a.id] = a.initial_balance ?? 0; });
      [...userTransactions].sort((a, b) => parseDateUTC(a.date).getTime() - parseDateUTC(b.date).getTime())
        .forEach(t => {
          const aid = t.account_id || userAccounts[0]?.id;
          if (aid && accountBalances[aid] !== undefined) accountBalances[aid] += t.type === 'income' ? t.amount : -t.amount;
        });
      const accountsWithBalances = userAccounts.map(a => ({ id: a.id, name: a.name, balance: accountBalances[a.id] || 0 }));

      const result = await answerFinancialQuestion({
        question: msg_body,
        transactions: userTransactions as any,
        accounts: accountsWithBalances,
        categories: userCategories,
        currency: foundProfile.preferred_currency || 'PEN',
        userName,
      });
      await sendWhatsAppMessage(from, result.answer);
    } else {
      // Registro de transacción
      if (!userAccounts.length) throw new Error(`User ${userId} has no accounts.`);

      let analysisResult;
      try {
        analysisResult = await analyzeTransactionText({ text: msg_body, existingCategories: userCategories, existingAccounts: userAccounts });
      } catch {
        await sendWhatsAppMessage(from, `🤔 No estoy seguro de cómo procesar eso. Sé más específico con el monto y descripción.`);
        return new NextResponse(null, { status: 200 });
      }

      if (!analysisResult?.amount || analysisResult.amount === 0) {
        await sendWhatsAppMessage(from, `🤔 No pude identificar el monto. Intenta "gasté 20 en comida".`);
        return new NextResponse(null, { status: 200 });
      }

      // --- Actualizar categorías si es nueva ---
      const catDocSnap = await getDoc(doc(db, 'user_categories', userId));
      let existingCategories: Category[] = catDocSnap.exists() ? (catDocSnap.data()?.items ?? []) : [];
      let needsUpdate = false;

      if (analysisResult.isNewCategory && !existingCategories.some(c => c.value === analysisResult.categoryValue)) {
        const newCat: Category = {
          label: analysisResult.category, value: analysisResult.categoryValue || generateUniqueCategoryValue(analysisResult.category),
          type: analysisResult.type, subcategories: [{ label: `Otros ${analysisResult.category}`, value: 'other' }]
        };
        if (analysisResult.subcategoryValue && analysisResult.subcategoryValue !== 'other') {
          newCat.subcategories!.push({ label: analysisResult.subcategory, value: analysisResult.subcategoryValue });
        }
        existingCategories.push(newCat);
        needsUpdate = true;
      } else if (analysisResult.subcategoryValue) {
        const parent = existingCategories.find(c => c.value === analysisResult.categoryValue);
        if (parent && !parent.subcategories?.some(s => s.value === analysisResult.subcategoryValue)) {
          parent.subcategories = [...(parent.subcategories || []), { label: analysisResult.subcategory, value: analysisResult.subcategoryValue }];
          needsUpdate = true;
        }
      }
      if (needsUpdate) await setDoc(doc(db, 'user_categories', userId), { user_id: userId, items: existingCategories }, { merge: true });

      const nowInPeru = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Lima" }));
      const transactionDate = startOfDay(nowInPeru).toISOString().split('T')[0];
      let accountId = analysisResult.accountId;
      if (!accountId || !userAccounts.some(a => a.id === accountId)) {
        accountId = userAccounts.find(a => a.name?.toLowerCase().includes('general'))?.id || userAccounts[0]?.id;
      }
      if (!accountId) {
        await sendWhatsAppMessage(from, `❌ No encontré una cuenta válida. Crea una en la app.`);
        return new NextResponse(null, { status: 200 });
      }

      const fullCategory = `${analysisResult.categoryValue}${analysisResult.subcategoryValue ? `/${analysisResult.subcategoryValue}` : ''}`;
      await addDoc(collection(db, 'transactions'), {
        user_id: userId, account_id: accountId, amount: analysisResult.amount,
        type: analysisResult.type, category: fullCategory, notes: analysisResult.notes, date: transactionDate,
        created_at: new Date().toISOString()
      });

      const accountName = userAccounts.find(a => a.id === accountId)?.name || 'Desconocida';
      const typeText = analysisResult.type === 'income' ? 'Ingreso' : 'Gasto';
      const typeEmoji = analysisResult.type === 'income' ? '🟢' : '🔴';
      let categoryText = analysisResult.category;
      if (analysisResult.subcategory) categoryText += ` / ${analysisResult.subcategory}`;

      await sendWhatsAppMessage(from,
        `✅ ¡Transacción registrada!\n\n${typeEmoji} *Tipo:* ${typeText}\n💸 *Monto:* ${analysisResult.amount.toFixed(2)}\n📂 *Categoría:* ${categoryText}\n💳 *Cuenta:* ${accountName}\n📝 *Notas:* ${analysisResult.notes}\n`
      );
    }

    await updateDoc(doc(db, 'profiles', userId), { last_whatsapp_message_at: new Date().toISOString() });
    return new NextResponse(null, { status: 200 });

  } catch (error: any) {
    console.error("FATAL ERROR in POST handler:", error);
    if (from) await sendWhatsAppMessage(from, "⚙️ Ocurrió un problema técnico. El equipo ya fue notificado.");
    return new NextResponse(JSON.stringify({ error: "Internal Server Error" }), { status: 500 });
  }
}
