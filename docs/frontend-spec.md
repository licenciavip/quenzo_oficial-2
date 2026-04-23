# Especificación Técnica del Frontend: Quenzo.app

Este documento actúa como el "Master Prompt" o especificación detallada de la interfaz de usuario y la experiencia de Quenzo.app. Describe los principios de diseño, la estructura técnica y el comportamiento visual.

## 1. Concepto y Estética Visual (UI/UX)
- **Estilo General**: Minimalismo moderno con un fuerte enfoque en **Glassmorphism** (efecto de vidrio esmerilado).
- **Efectos de Capa**: Las tarjetas y paneles utilizan `backdrop-blur` (desenfoque de fondo) y una opacidad sutil (85% en modo claro, 75% en modo oscuro) para crear profundidad.
- **Bordes y Esquinas**: Esquinas muy redondeadas (`border-radius: 1rem` o `16px`) para una sensación amigable y orgánica.
- **Sombras**: Uso de `shadow-lg` con intensidades bajas para evitar saturar la vista, dando una apariencia de elevación natural.

## 2. Sistema de Diseño (Design System)

### Paleta de Colores (Basada en HSL)
- **Primario**: Azul vibrante (`214, 90%, 52%`) usado para acciones principales, botones y estados activos.
- **Fondo (Background)**:
  - Modo Claro: Gris muy claro azulado (`220 20% 96%`).
  - Modo Oscuro: Negro azulado profundo (`220 15% 10%`).
- **Semántica**:
  - **Éxito (Ingresos)**: Verde esmeralda suave para textos y fondos translúcidos.
  - **Destructivo (Gastos)**: Rojo coral suave para destacar salidas de dinero.

### Tipografía
- **Títulos y Encabezados**: *Space Grotesk*. Una fuente geométrica que aporta carácter y modernidad. Se usa en `font-bold` con un `tracking-tight`.
- **Cuerpo de Texto**: *Inter*. Estándar de la industria para legibilidad máxima en pantallas digitales.
- **Tamaños**: Uso de una escala compacta (`xs: 10px`, `sm: 12px`, `base: 13px`) para permitir mostrar más información en pantallas móviles sin agobiar.

## 3. Arquitectura de Layout
- **Header**: Fijo en la parte superior con desenfoque de fondo. Contiene el logo, acceso a notificaciones y perfil.
- **BottomNavBar (Móvil)**: Barra de navegación inferior fija con 5 espacios. El botón central es un círculo destacado (`Plus`) para la acción principal de añadir transacciones.
- **Contenedor Principal**: Scroll suave con un `padding-bottom` extendido para que el contenido no quede oculto tras la barra de navegación.

## 4. Pantallas Principales y Funcionalidad

### Dashboard (Panel de Control)
- **Resumen de Balance**: Tipografía grande y clara.
- **Selector de Mes**: Navegación horizontal entre meses.
- **Tarjetas de Ingreso/Gasto**: Paneles divididos al 50% con colores de fondo sutiles para identificar rápidamente el flujo mensual.
- **Lista de Recientes**: Lista simplificada de las últimas 5 transacciones con iconos de categoría.

### Transacciones (Gestión de Datos)
- **Filtros**: Acordeón plegable en móvil que permite filtrar por categoría y rango de fechas.
- **DataTable**: En escritorio se muestra como tabla clásica; en móvil se transforma en una lista de tarjetas optimizadas para lectura vertical.
- **Formularios**: Presentados en `Sheets` (hojas que suben desde abajo) para facilitar el uso con una sola mano en móviles.

### Estadísticas (Visualización de Datos)
- **Lógica de Gráficos**: Uso de `Recharts`.
- **Tendencia de Saldo**: Gráfico de área con gradiente descendente.
- **PieChart**: Desglose circular de gastos por categoría con leyenda interactiva.
- **Resúmenes Comparativos**: Comparación porcentual contra el periodo anterior.

### Categorías
- **Jerarquía**: Sistema de Categoría -> Subcategoría.
- **Interactividad**: Listado colapsable (`Collapsible`) para mantener la interfaz limpia.
- **Personalización**: CRUD completo (Crear, Leer, Actualizar, Borrar) para que el usuario defina su propio sistema.

## 5. Lógica de Estado y Datos
- **Sincronización en Tiempo Real**: Uso de hooks personalizados (`useCollection`, `useDoc`) que escuchan cambios en Firebase Firestore.
- **Persistencia Local**: El sistema de moneda y el tema (oscuro/claro) se guardan en `localStorage` para una carga instantánea.
- **Optimistic UI**: Las transacciones se reflejan en la interfaz de inmediato antes de confirmar la escritura en la base de datos para una sensación de velocidad extrema.