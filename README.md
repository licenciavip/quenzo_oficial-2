# Quenzo.app: Tu Gestor Financiero Personal

Quenzo.app es una aplicación web moderna y potente, construida con Next.js, diseñada para ayudarte a tomar el control de tus finanzas personales de una manera intuitiva y eficiente. Con un enfoque en la simplicidad y el control manual, Quenzo.app transforma la gestión de tus ingresos y gastos en una experiencia fluida y reveladora.

## ✨ Características Principales

### 🎨 **Diseño Moderno y Atractivo**
- **Interfaz Limpia y Minimalista**: Disfruta de una experiencia visual despejada que te permite concentrarte en lo que importa: tus finanzas.
- **Efecto de Vidrio (Glassmorphism)**: Las tarjetas y componentes tienen un sutil efecto translúcido que le da un toque sofisticado y moderno a la interfaz.
- **Modo Claro y Oscuro**: Cambia entre temas para adaptar la aplicación a tus preferencias visuales y reducir la fatiga visual.
- **Diseño Responsivo**: La aplicación está optimizada para funcionar a la perfección tanto en tu computadora de escritorio como en tu dispositivo móvil.
- **Navegación Intuitiva**: Muévete fácilmente entre las secciones principales con una barra de navegación inferior en la vista móvil, manteniendo las funciones clave siempre al alcance de tu mano.

### 📈 **Dashboard Principal**
Tu centro de operaciones financieras. De un vistazo, puedes ver tu balance mensual, un resumen de tus ingresos y gastos, y tus transacciones más recientes. El selector de mes te permite navegar fácilmente a través de tu historial financiero.

### 💸 **Gestión de Transacciones**
- **Formulario Manual Completo**: Añade ingresos y gastos de forma tradicional con un formulario fácil de usar que te permite especificar el monto, tipo, categoría, fecha y notas.
- **Listado y Filtros Avanzados**: Visualiza todas tus transacciones en una tabla detallada. Puedes filtrar por descripción, categoría o rangos de fecha para encontrar exactamente lo que buscas y tener una visión clara de tus movimientos.

### 🎨 **Categorización Totalmente Personalizada**
- **Crea tus Propias Reglas**: Diseña un sistema de seguimiento que se ajuste perfectamente a tu estilo de vida. Tienes el poder de crear, editar y eliminar tus propias categorías y subcategorías para ingresos y gastos.
- **Organización a tu Medida**: Asigna nombres que tengan sentido para ti, permitiendo un seguimiento financiero totalmente personalizado y preciso.

### 📊 **Estadísticas Visuales y Detalladas**
- **Flujo de Caja Interactivo**: Un gráfico que muestra la tendencia de tus ingresos y gastos a lo largo del tiempo, con la opción de ver los últimos 7, 30 o 90 días para identificar patrones.
- **Gastos por Categoría**: Un gráfico de pastel que desglosa tus gastos para que sepas exactamente a dónde se va tu dinero en el último mes.
- **Resúmenes Comparativos**: Tablas que comparan tus ingresos y gastos del mes actual con el mes anterior, categoría por categoría, para que puedas evaluar tu progreso.

### ⚙️ **Configuración de Cuenta y Cuentas Múltiples**
- **Modo Simple o Pro**: Elige entre un modo "Simple" con una única cuenta general, o un modo "Pro" para gestionar múltiples cuentas de forma individual (ej: Efectivo, Tarjeta de Crédito, Ahorros).
- **Gestión de Perfil**: Administra tu información, elige tu moneda de preferencia (PEN, USD, EUR) y maneja la privacidad de tus datos.
- **Control Total de tus Datos**: Tienes la opción de eliminar todo tu historial financiero o tu cuenta por completo en cualquier momento, de forma fácil y segura.

## 🚀 Cómo ejecutar este proyecto localmente

Si deseas descargar estos archivos y ejecutarlos en tu propia máquina, sigue estos pasos:

### 1. Requisitos Previos
- **Node.js** (Versión 18 o superior).
- **npm** o **yarn**.
- Una cuenta de **Firebase** con un proyecto creado.

### 2. Instalación
1. Crea una carpeta local y copia todos los archivos del proyecto manteniendo la estructura de carpetas.
2. Abre una terminal en esa carpeta y ejecuta:
   ```bash
   npm install
   ```

### 3. Configuración de Firebase
1. Crea un archivo llamado `.env.local` en la raíz del proyecto.
2. Copia tus credenciales de Firebase (las puedes encontrar en la configuración del proyecto en el Firebase Console) siguiendo este formato:
   ```env
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=tu-id-de-proyecto
   NEXT_PUBLIC_FIREBASE_APP_ID=tu-app-id
   NEXT_PUBLIC_FIREBASE_API_KEY=tu-api-key
   # ... y el resto de valores que aparecen en src/lib/firebase.ts
   ```

### 4. Ejecución
Para iniciar el servidor de desarrollo:
```bash
npm run dev
```
La aplicación estará disponible en `http://localhost:9002`.

## 🐙 Cómo subir este proyecto a GitHub

Si ya tienes los archivos en tu computadora y quieres subirlos a un nuevo repositorio de GitHub, sigue estos pasos:

1. **Crea un nuevo repositorio** en tu cuenta de GitHub (no añadas README, .gitignore ni licencia, ya que el proyecto ya los tiene).
2. **Abre una terminal** dentro de la carpeta raíz de tu proyecto local.
3. **Inicializa el repositorio Git local**:
   ```bash
   git init
   ```
4. **Añade todos los archivos** al área de preparación:
   ```bash
   git add .
   ```
5. **Crea el primer commit**:
   ```bash
   git commit -m "Primer commit de Quenzo.app"
   ```
6. **Define la rama principal**:
   ```bash
   git branch -M main
   ```
7. **Conecta tu repositorio local con el de GitHub** (reemplaza la URL con la de tu repositorio):
   ```bash
   git remote add origin https://github.com/TU_USUARIO/NOMBRE_DEL_REPO.git
   ```
8. **Sube los archivos**:
   ```bash
   git push -u origin main
   ```

## 🛠️ Stack Tecnológico

- **Framework**: Next.js (con App Router)
- **Lenguaje**: TypeScript
- **Estilos**: Tailwind CSS con Radix UI y ShadCN para componentes.
- **Base de Datos y Autenticación**: Firebase (Firestore y Authentication).
- **Gráficos**: Recharts.
- **Manejo de Formularios**: React Hook Form con Zod para validación.
- **Componentes**: shadcn/ui.
