# AGENTS.md

## Project Overview

**Trellito** is a minimalist Trello-like Kanban web application built with pure **HTML5, CSS3, and vanilla JavaScript**—no frameworks, no external libraries, and no build step.

## Language & Localization Rules

- **Source code:** All filenames, HTML IDs/classes, CSS custom properties, JavaScript variables, functions, comments, and `localStorage` keys must be written in **English**.
- **UI text:** All user-facing text in the application must be written in **Spanish**.
- **Documentation:** `README.md` is written in **Spanish**; `agents.md` is written in **English**.

## File Structure

- `index.html`: Semantic HTML5 document (`lang="es"`) with classic `<script defer src="app.js">` loading for direct `file://` compatibility.
- `styles.css`: Minimalist classic Trello blue light-mode theme (`#0079bf` board, `#026aa7` header, `#ebecf0` columns, `#ffffff` cards) and drag-and-drop visual states.
- `app.js`: Self-contained IIFE managing board state, DOM rendering, native HTML5 Drag & Drop, and `localStorage` persistence.
- `README.md`: Project overview and usage instructions in Spanish.

## Implemented Behavior & Constraints

- **Columns:** Three fixed columns: `"Por hacer"` (`todo`), `"En progreso"` (`in-progress`), and `"Hecho"` (`done`).
- **Cards:** Title-only cards. Users can create cards inline in any column (`+ Añadir una tarjeta`) and move them between columns. Editing and deleting cards are intentionally omitted.
- **Drag & Drop:** Uses native desktop HTML5 Drag & Drop (`draggable="true"`). Dropping a card into a column always inserts it at the **top** (`unshift`) of the target column.
- **Persistence:** Automatically reads/writes state to `localStorage` under the key `trellito_board_v1` (wrapped in `try/catch`). On first visit (when `localStorage` is empty or invalid), initializes with sample Spanish cards (`DEFAULT_BOARD`).
- **Security:** User-provided card titles are rendered strictly with `textContent` to prevent HTML injection/XSS.
