# Trellito

Aplicación web tipo tablero Kanban inspirada en Trello, construida con **HTML5, CSS3 y JavaScript puro** (sin frameworks, sin dependencias externas ni herramientas de compilación).

## Características

- **Tres columnas fijas:** `"Por hacer"`, `"En progreso"` y `"Hecho"`.
- **Creación de tarjetas:** Añade tarjetas nuevas directamente desde cualquier columna con el botón **"+ Añadir una tarjeta"**.
- **Arrastrar y soltar (Drag & Drop):** Mueve tarjetas entre columnas arrastrándolas; al soltarlas, se colocan automáticamente en el tope de la columna destino.
- **Persistencia local:** Todo el estado del tablero se guarda automáticamente en `localStorage` (`trellito_board_v1`), por lo que tus tarjetas permanecen intactas al recargar la página.

## Cómo usar

1. Abre el archivo `index.html` haciendo **doble clic** directamente desde tu explorador de archivos (no requiere servidor local).
2. Haz clic en **"+ Añadir una tarjeta"** en cualquiera de las columnas, escribe el título y presiona **Enter** o haz clic en **"Añadir tarjeta"**.
3. Arrastra cualquier tarjeta hacia otra columna para moverla al principio de esa lista.

## Estructura del proyecto

- `index.html`: Estructura semántica del tablero.
- `styles.css`: Estilos en modo claro con paleta azul clásica.
- `app.js`: Lógica del tablero, manejo de eventos *Drag & Drop* y persistencia en `localStorage`.
- `README.md`: Documentación del proyecto en español.

> **Nota de desarrollo:** Todo el código fuente (archivos, clases, variables, funciones y comentarios) está escrito en inglés, mientras que todos los textos visibles de la interfaz de usuario están en español.
