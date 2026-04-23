
"use client";

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Loader2, Mic, Send, Sparkles, Image as ImageIcon, Upload, Edit, Check, StopCircle } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Form, FormControl, FormField, FormItem } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { analyzeTransactionText, analyzeReceipt } from '@/app/actions/ai-actions';
import type { AnalyzeTransactionTextOutput } from '@/ai/flows/analyze-transaction-text';
import type { AnalyzeReceiptOutput } from '@/ai/flows/analyze-receipt';
import { useCategories } from '@/hooks/use-categories';
import { useAccounts } from '@/hooks/use-accounts';
import { useToast } from '@/hooks/use-toast';
import { TransactionForm, TransactionFormValues } from './TransactionForm';
import { useTransactions } from '@/hooks/use-transactions';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from '@/lib/utils';
import { Card, CardContent } from '../ui/card';
import { useCurrency } from '@/hooks/use-currency';
import { Badge } from '../ui/badge';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { transcribeAudio } from '@/app/actions/ai-actions';

interface AIChatTransactionSheetProps {
    onSuccess: () => void;
}

const formSchema = z.object({
    prompt: z.string().min(1, "El mensaje no puede estar vacío."),
});

type ChatFormValues = z.infer<typeof formSchema>;

type AnalysisResult = (AnalyzeTransactionTextOutput | AnalyzeReceiptOutput) & {
    isNewCategory?: boolean;
};


const ConfirmationSummary = ({ result, onConfirm, onEdit }: { result: AnalysisResult; onConfirm: () => void; onEdit: () => void; }) => {
    const { getCategoryByValue, getSubcategoryByValue } = useCategories();
    const { getAccountName } = useAccounts();
    const { currency } = useCurrency();

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat("es-ES", {
            style: "currency",
            currency: currency,
        }).format(amount);
    }

    const category = getCategoryByValue(result.categoryValue) || { label: result.category, value: result.categoryValue };
    const subcategory = getSubcategoryByValue(category.value, result.subcategoryValue) || (result.subcategoryValue ? { label: result.subcategory, value: result.subcategoryValue } : null);

    return (
        <div className="space-y-6">
            <Card>
                <CardContent className="p-4 space-y-4">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-xs text-muted-foreground">Monto</p>
                            <p className={cn("text-2xl font-medium", result.type === 'expense' ? 'text-red-500' : 'text-green-500')}>{formatCurrency(result.amount)}</p>
                        </div>
                        <Badge variant={result.type === 'expense' ? 'destructive' : 'success'} className="font-medium">
                            {result.type === 'expense' ? 'Gasto' : 'Ingreso'}
                        </Badge>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <p className="text-xs text-muted-foreground">Categoría</p>
                            <p className="font-medium">{category.label}</p>
                        </div>
                        {subcategory && (
                            <div>
                                <p className="text-xs text-muted-foreground">Subcategoría</p>
                                <Badge variant={result.type === 'expense' ? 'destructive' : 'success'} className="font-medium">{subcategory.label}</Badge>
                            </div>
                        )}
                    </div>

                    <div>
                        <p className="text-xs text-muted-foreground">Cuenta</p>
                        <p className="font-medium">{getAccountName(result.accountId)}</p>
                    </div>
                    <div>
                        <p className="text-xs text-muted-foreground">Fecha</p>
                        <p className="font-medium">{format(new Date(), "d 'de' MMMM 'de' yyyy", { locale: es })}</p>
                    </div>

                    {result.notes && (
                        <div>
                            <p className="text-xs text-muted-foreground">Notas</p>
                            <p className="font-medium">{result.notes}</p>
                        </div>
                    )}
                </CardContent>
            </Card>
            <div className="flex flex-col gap-3">
                <Button size="lg" onClick={onConfirm}>
                    <Check className="mr-2 h-4 w-4" />
                    Confirmar y Guardar
                </Button>
                <Button variant="outline" onClick={onEdit}>
                    <Edit className="mr-2 h-4 w-4" />
                    Editar
                </Button>
            </div>
        </div>
    )
}

export function AIChatTransactionSheet({ onSuccess }: AIChatTransactionSheetProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [isTranscribing, setIsTranscribing] = useState(false);
    const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
    const [currentView, setCurrentView] = useState<'input' | 'confirm' | 'edit'>('input');
    const { toast } = useToast();
    const { categories, addCategory } = useCategories();
    const { accounts, getDefaultAccount } = useAccounts();
    const { addTransaction } = useTransactions();
    const imageInputRef = useRef<HTMLInputElement>(null);

    const [isRecording, setIsRecording] = useState(false);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);

    const form = useForm<ChatFormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: { prompt: "" },
    });

    const handleAudioSubmit = async (audioDataUri: string) => {
        setIsTranscribing(true);
        try {
            const result = await transcribeAudio({ audioDataUri });
            if (!result.text) {
                throw new Error("La transcripción no devolvió texto.");
            }
            form.setValue('prompt', result.text);
            form.trigger('prompt'); // Forzar validación para activar el botón
            toast({ title: "Audio transcrito", description: "El texto ha sido añadido. Ahora puedes analizarlo." });
        } catch (error) {
            console.error("Error transcribing audio:", error);
            toast({ title: "Error de transcripción", description: "No se pudo convertir el audio a texto.", variant: "destructive" });
        } finally {
            setIsTranscribing(false);
        }
    };

    const handleStartRecording = async () => {
        try {
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                toast({ title: "Audio no soportado", description: "Tu navegador no soporta la grabación de audio.", variant: "destructive" });
                return;
            }

            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const recorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
            mediaRecorderRef.current = recorder;
            audioChunksRef.current = [];

            recorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    audioChunksRef.current.push(event.data);
                }
            };

            recorder.onstop = async () => {
                const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                if (audioBlob.size === 0) return;

                const reader = new FileReader();
                reader.onloadend = async () => {
                    const audioDataUri = reader.result as string;
                    await handleAudioSubmit(audioDataUri);
                };
                reader.readAsDataURL(audioBlob);
                stream.getTracks().forEach(track => track.stop());
            };

            recorder.start();
            setIsRecording(true);
        } catch (error) {
            console.error("Error accessing microphone:", error);
            toast({ title: "Error de Micrófono", description: "No se pudo acceder al micrófono. Por favor, revisa los permisos.", variant: "destructive" });
        }
    };

    const handleStopRecording = () => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
            mediaRecorderRef.current.stop();
        }
        setIsRecording(false);
    };

    const handleToggleRecording = () => {
        if (isRecording) {
            handleStopRecording();
        } else {
            handleStartRecording();
        }
    };

    const handleTextSubmit = async (data: ChatFormValues) => {
        setIsLoading(true);
        setAnalysisResult(null);
        try {
            const result = await analyzeTransactionText({
                text: data.prompt,
                existingCategories: categories,
                existingAccounts: accounts,
            });
            setAnalysisResult(result);
            setCurrentView('confirm');
        } catch (error: any) {
            console.error("AI text analysis error:", error);
            const msg = error?.message || error?.error?.message || "Error desconocido";
            toast({ title: "Error de IA", description: msg, variant: "destructive" });
        } finally {
            setIsLoading(false);
        }
    };

    const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onloadend = async () => {
            const dataUri = reader.result as string;
            setIsLoading(true);
            setAnalysisResult(null);
            form.reset({ prompt: '' });
            try {
                const result = await analyzeReceipt({
                    photoDataUri: dataUri,
                    existingCategories: categories,
                    existingAccounts: accounts,
                });
                setAnalysisResult(result);
                setCurrentView('confirm');
            } catch (error) {
                toast({ title: "Error de IA", description: "No se pudo analizar el recibo.", variant: "destructive" });
            } finally {
                setIsLoading(false);
            }
        };
        reader.readAsDataURL(file);
    };

    const handleDirectConfirm = async () => {
        if (!analysisResult) return;

        // Verify the accountId from AI is a real account, fallback to default
        const validAccount = accounts.find(a => a.id === analysisResult.accountId);
        const safeAccountId = validAccount?.id || getDefaultAccount()?.id || accounts[0]?.id;

        console.log('[handleDirectConfirm] result:', analysisResult);
        console.log('[handleDirectConfirm] using accountId:', safeAccountId);

        if (!safeAccountId) {
            toast({ title: "Error", description: "No se encontró ninguna cuenta. Crea una cuenta primero.", variant: "destructive" });
            return;
        }

        const transactionData: Partial<TransactionFormValues> = {
            accountId: safeAccountId,
            amount: analysisResult.amount,
            type: analysisResult.type,
            notes: analysisResult.notes,
            category: analysisResult.categoryValue,
            subcategory: analysisResult.subcategoryValue,
            date: new Date(),
        };

        await handleTransactionSave(transactionData as TransactionFormValues);
    }

    const handleTransactionSave = async (data: TransactionFormValues) => {
        setIsLoading(true);
        try {
            let categoryValue = data.category;
            let subcategoryValue = data.subcategory;

            // Save new category + subcategory if AI flagged isNewCategory
            if (analysisResult?.isNewCategory) {
                const subLabel = analysisResult.subcategory || 'Otros';
                const subVal = analysisResult.subcategoryValue || 'otros';
                const newCatValue = await addCategory({
                    label: analysisResult.category,
                    type: data.type,
                    subcategories: [{ label: subLabel, value: subVal }],
                });
                categoryValue = newCatValue;
                subcategoryValue = subVal;
            }

            const finalCategoryString = subcategoryValue
                ? `${categoryValue}/${subcategoryValue}`
                : categoryValue;

            // ✅ await so Supabase insert completes before we close
            await addTransaction({
                accountId: data.accountId,
                amount: data.amount,
                type: data.type,
                category: finalCategoryString,
                date: data.date,
                notes: data.notes || '',
            });

            toast({
                title: "✅ Transacción guardada",
                description: `${data.type === 'expense' ? 'Gasto' : 'Ingreso'} registrado correctamente.`,
            });
            resetState();
            onSuccess();
        } catch (error: any) {
            console.error('Error saving transaction:', error);
            toast({ title: "Error al guardar", description: error?.message || "No se pudo guardar la transacción.", variant: "destructive" });
        } finally {
            setIsLoading(false);
        }
    };

    const resetState = () => {
        form.reset({ prompt: '' });
        setAnalysisResult(null);
        setCurrentView('input');
        setIsLoading(false);
        if (isRecording) {
            handleStopRecording();
        }
    };

    const renderInputView = () => (
        <>
            <SheetHeader className="pt-4 text-center">
                <SheetTitle>Añadir con IA</SheetTitle>
                <SheetDescription className="flex items-center justify-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-primary" />
                    Potenciado por OpenAI
                </SheetDescription>
            </SheetHeader>

            <Tabs defaultValue="text" className="w-full mt-6">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="text">Texto y Voz</TabsTrigger>
                    <TabsTrigger value="receipt">Recibo</TabsTrigger>
                </TabsList>
                <TabsContent value="text" className="mt-6">
                    <div className="text-center text-sm text-muted-foreground mb-4 flex items-start justify-center gap-2">
                        <Sparkles className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                        <span>Describe tu gasto o ingreso. Por ejemplo: "café de 5 dólares esta mañana" o "recibí 300 por un proyecto".</span>
                    </div>
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(handleTextSubmit)} className="space-y-4">
                            <FormField
                                control={form.control}
                                name="prompt"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormControl>
                                            <div className="relative">
                                                <Textarea
                                                    placeholder={isRecording ? "Grabando... Pulsa para detener." : "Escribe o dicta tu transacción aquí..."}
                                                    className="min-h-[120px] pr-10"
                                                    {...field} />
                                                <Button type="button" size="icon" variant={isRecording ? "destructive" : "ghost"} onClick={handleToggleRecording} disabled={isLoading || isTranscribing} className="absolute bottom-2 right-2 h-8 w-8">
                                                    {isRecording ? <StopCircle className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                                                </Button>
                                            </div>
                                        </FormControl>
                                    </FormItem>
                                )}
                            />
                            <Button type="submit" size="lg" className="w-full" disabled={isLoading || isTranscribing || !form.formState.isValid || isRecording}>
                                <Send className="mr-2 h-4 w-4" />
                                Analizar Texto
                            </Button>
                        </form>
                    </Form>
                </TabsContent>
                <TabsContent value="receipt" className="mt-6">
                    <div className="text-center text-sm text-muted-foreground mb-4 flex items-start justify-center gap-2">
                        <ImageIcon className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                        <span>Toma o sube una foto de tu recibo y la IA extraerá los datos por ti.</span>
                    </div>
                    <input type="file" accept="image/*" ref={imageInputRef} onChange={handleImageChange} className="hidden" />
                    <Button size="lg" className="w-full" onClick={() => imageInputRef.current?.click()} disabled={isLoading}>
                        <Upload className="mr-2 h-4 w-4" />
                        Subir Recibo
                    </Button>
                </TabsContent>
            </Tabs>
        </>
    );

    const renderConfirmView = () => {
        if (!analysisResult) return renderInputView();
        return (
            <>
                <SheetHeader className="pt-4 text-center">
                    <SheetTitle>Confirmar Transacción</SheetTitle>
                    <SheetDescription className="flex items-center justify-center gap-1.5">
                        <Sparkles className="h-3.5 w-3.5 text-primary" />
                        Revisa los datos extraídos por la IA.
                    </SheetDescription>
                </SheetHeader>
                <div className="mt-6">
                    <ConfirmationSummary
                        result={analysisResult}
                        onConfirm={handleDirectConfirm}
                        onEdit={() => setCurrentView('edit')}
                    />
                </div>
            </>
        )
    }

    const renderEditView = () => {
        if (!analysisResult) return renderInputView();

        const defaultConfirmValues: Partial<TransactionFormValues> = {
            accountId: analysisResult.accountId,
            amount: analysisResult.amount,
            type: analysisResult.type,
            notes: analysisResult.notes,
            category: analysisResult.categoryValue,
            subcategory: analysisResult.subcategoryValue,
            date: new Date(),
        };

        return (
            <>
                <SheetHeader className="pt-4">
                    <SheetTitle>Editar Transacción</SheetTitle>
                    <SheetDescription>Verifica los datos extraídos por la IA y guárdalos.</SheetDescription>
                </SheetHeader>
                <div className="mt-8">
                    <TransactionForm
                        defaultValues={defaultConfirmValues}
                        onSuccess={handleTransactionSave}
                        onCancel={() => setCurrentView('confirm')}
                        submitButtonText="Guardar Cambios"
                    />
                </div>
            </>
        )
    }

    const renderContent = () => {
        if (isLoading || isTranscribing) {
            return (
                <div className="flex flex-col h-full items-center justify-center text-center">
                    <Loader2 className="h-10 w-10 text-primary animate-spin mx-auto" />
                    <p className="text-muted-foreground mt-4">{isLoading ? 'Analizando...' : 'Transcribiendo audio...'}</p>
                </div>
            )
        }

        switch (currentView) {
            case 'confirm':
                return renderConfirmView();
            case 'edit':
                return renderEditView();
            case 'input':
            default:
                return renderInputView();
        }
    }


    return (
        <SheetContent side="bottom" showHandle={true} className="h-[85vh] overflow-y-auto" onInteractOutside={(e) => e.preventDefault()} onEscapeKeyDown={(e) => e.preventDefault()}>
            {renderContent()}
        </SheetContent>
    )
}
