(() => {
  'use strict';

  const STORAGE_KEY = 'trellito_board_v1';

  const DEFAULT_BOARD = {
    version: 1,
    columns: [
      {
        id: 'todo',
        title: 'Por hacer',
        cards: [
          { id: 'sample-1', title: 'Revisar requisitos del proyecto' },
          { id: 'sample-2', title: 'Organizar tareas pendientes' }
        ]
      },
      {
        id: 'in-progress',
        title: 'En progreso',
        cards: [
          { id: 'sample-3', title: 'Construir tablero Kanban en Trellito' }
        ]
      },
      {
        id: 'done',
        title: 'Hecho',
        cards: [
          { id: 'sample-4', title: 'Crear proyecto inicial' }
        ]
      },
      {
        id: 'archived',
        title: 'Archivados',
        cards: []
      }
    ]
  };

  let boardState = loadBoardState();
  let activeComposerColumnId = null;
  let draggedCardId = null;

  const boardElement = document.getElementById('board');
  const announcerElement = document.getElementById('sr-announcer');

  function announce(message) {
    if (!announcerElement) return;
    announcerElement.textContent = '';
    requestAnimationFrame(() => {
      announcerElement.textContent = message;
    });
  }

  function cloneDefaultBoard() {
    return JSON.parse(JSON.stringify(DEFAULT_BOARD));
  }

  function isValidBoardState(data) {
    return (
      data &&
      typeof data === 'object' &&
      Array.isArray(data.columns) &&
      (data.columns.length === 3 || data.columns.length === 4) &&
      data.columns.every(
        (col) =>
          col &&
          typeof col.id === 'string' &&
          typeof col.title === 'string' &&
          Array.isArray(col.cards)
      )
    );
  }

  function loadBoardState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const initial = cloneDefaultBoard();
        saveBoardState(initial);
        return initial;
      }
      const parsed = JSON.parse(raw);
      if (isValidBoardState(parsed)) {
        if (!parsed.columns.some((col) => col.id === 'archived')) {
          parsed.columns.push({
            id: 'archived',
            title: 'Archivados',
            cards: []
          });
          saveBoardState(parsed);
        }
        return parsed;
      }
    } catch {
      // Fallback to default board if localStorage is unavailable or corrupted
    }
    return cloneDefaultBoard();
  }

  function saveBoardState(stateToSave = boardState) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
    } catch {
      // Ignore storage quota or private-mode errors gracefully
    }
  }

  function generateCardId() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    return `card-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  }

  function addCard(columnId, rawTitle) {
    const title = rawTitle.trim();
    if (!title) return;

    const targetColumn = boardState.columns.find((col) => col.id === columnId);
    if (!targetColumn) return;

    targetColumn.cards.push({
      id: generateCardId(),
      title
    });

    activeComposerColumnId = null;
    saveBoardState();
    renderBoard();
    announce(`Tarjeta añadida a ${targetColumn.title}`);
  }

  function moveCardToTop(cardId, targetColumnId) {
    if (!cardId || !targetColumnId) return;

    let movedCard = null;
    for (const column of boardState.columns) {
      const cardIndex = column.cards.findIndex((card) => card.id === cardId);
      if (cardIndex !== -1) {
        movedCard = column.cards.splice(cardIndex, 1)[0];
        break;
      }
    }

    if (!movedCard) return;

    const targetColumn = boardState.columns.find((col) => col.id === targetColumnId);
    if (!targetColumn) return;

    targetColumn.cards.unshift(movedCard);
    saveBoardState();
    renderBoard();
    announce(`Tarjeta movida a ${targetColumn.title}`);
  }

  function createCardElement(card, columnIndex) {
    const cardEl = document.createElement('article');
    cardEl.className = 'card';
    cardEl.draggable = true;

    const titleEl = document.createElement('span');
    titleEl.className = 'card-title';
    titleEl.textContent = card.title;
    cardEl.appendChild(titleEl);

    const actionsEl = document.createElement('div');
    actionsEl.className = 'card-actions';

    if (columnIndex > 0) {
      const prevCol = boardState.columns[columnIndex - 1];
      const prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'card-move-btn';
      prevBtn.textContent = '←';
      prevBtn.setAttribute('aria-label', `Mover "${card.title}" a ${prevCol.title}`);
      prevBtn.title = `Mover a ${prevCol.title}`;
      prevBtn.addEventListener('click', () => moveCardToTop(card.id, prevCol.id));
      actionsEl.appendChild(prevBtn);
    }

    if (columnIndex < boardState.columns.length - 1) {
      const nextCol = boardState.columns[columnIndex + 1];
      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'card-move-btn';
      nextBtn.textContent = '→';
      nextBtn.setAttribute('aria-label', `Mover "${card.title}" a ${nextCol.title}`);
      nextBtn.title = `Mover a ${nextCol.title}`;
      nextBtn.addEventListener('click', () => moveCardToTop(card.id, nextCol.id));
      actionsEl.appendChild(nextBtn);
    }

    cardEl.appendChild(actionsEl);

    cardEl.addEventListener('dragstart', (event) => {
      draggedCardId = card.id;
      cardEl.classList.add('card--dragging');
      if (event.dataTransfer) {
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', card.id);
      }
    });

    cardEl.addEventListener('dragend', () => {
      draggedCardId = null;
      cardEl.classList.remove('card--dragging');
    });

    return cardEl;
  }

  function createComposerElement(columnId) {
    const formEl = document.createElement('form');
    formEl.className = 'card-composer';

    const textareaEl = document.createElement('textarea');
    textareaEl.className = 'card-composer-input';
    textareaEl.rows = 2;
    textareaEl.placeholder = 'Escribe un título para esta tarjeta...';
    textareaEl.setAttribute('aria-label', 'Título de la tarjeta');

    const actionsEl = document.createElement('div');
    actionsEl.className = 'card-composer-actions';

    const submitBtn = document.createElement('button');
    submitBtn.type = 'submit';
    submitBtn.className = 'btn-primary';
    submitBtn.textContent = 'Añadir tarjeta';

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'btn-cancel';
    cancelBtn.textContent = 'Cancelar';

    cancelBtn.addEventListener('click', () => {
      activeComposerColumnId = null;
      renderBoard();
    });

    formEl.addEventListener('submit', (event) => {
      event.preventDefault();
      addCard(columnId, textareaEl.value);
    });

    textareaEl.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        addCard(columnId, textareaEl.value);
      } else if (event.key === 'Escape') {
        activeComposerColumnId = null;
        renderBoard();
      }
    });

    actionsEl.appendChild(submitBtn);
    actionsEl.appendChild(cancelBtn);
    formEl.appendChild(textareaEl);
    formEl.appendChild(actionsEl);

    setTimeout(() => textareaEl.focus(), 0);
    return formEl;
  }

  function createColumnElement(column, columnIndex) {
    const columnEl = document.createElement('section');
    columnEl.className = 'column';
    columnEl.dataset.columnId = column.id;
    const titleId = `column-title-${column.id}`;
    columnEl.setAttribute('aria-labelledby', titleId);

    columnEl.addEventListener('dragover', (event) => {
      event.preventDefault();
      columnEl.classList.add('column--drag-over');
    });

    columnEl.addEventListener('dragleave', (event) => {
      if (!columnEl.contains(event.relatedTarget)) {
        columnEl.classList.remove('column--drag-over');
      }
    });

    columnEl.addEventListener('drop', (event) => {
      event.preventDefault();
      columnEl.classList.remove('column--drag-over');
      const cardId =
        draggedCardId ||
        (event.dataTransfer ? event.dataTransfer.getData('text/plain') : '');
      if (cardId) {
        moveCardToTop(cardId, column.id);
        draggedCardId = null;
      }
    });

    const headerEl = document.createElement('div');
    headerEl.className = 'column-header';

    const titleEl = document.createElement('h2');
    titleEl.id = titleId;
    titleEl.className = 'column-title';
    titleEl.textContent = column.title;

    const countEl = document.createElement('span');
    countEl.className = 'column-count';
    countEl.textContent = String(column.cards.length);
    countEl.setAttribute('aria-label', `${column.cards.length} tarjetas`);

    headerEl.appendChild(titleEl);
    headerEl.appendChild(countEl);
    columnEl.appendChild(headerEl);

    const listEl = document.createElement('div');
    listEl.className = 'card-list';

    if (column.cards.length === 0) {
      const emptyEl = document.createElement('div');
      emptyEl.className = 'empty-state';
      emptyEl.textContent = 'Suelta una tarjeta aquí';
      listEl.appendChild(emptyEl);
    } else {
      column.cards.forEach((card) => {
        listEl.appendChild(createCardElement(card, columnIndex));
      });
    }

    columnEl.appendChild(listEl);

    if (activeComposerColumnId === column.id) {
      columnEl.appendChild(createComposerElement(column.id));
    } else {
      const addTrigger = document.createElement('button');
      addTrigger.type = 'button';
      addTrigger.className = 'add-card-trigger';
      addTrigger.textContent = '+ Añadir una tarjeta';
      addTrigger.addEventListener('click', () => {
        activeComposerColumnId = column.id;
        renderBoard();
      });
      columnEl.appendChild(addTrigger);
    }

    return columnEl;
  }

  function renderBoard() {
    boardElement.innerHTML = '';
    boardState.columns.forEach((column, columnIndex) => {
      boardElement.appendChild(createColumnElement(column, columnIndex));
    });
  }

  renderBoard();
})();
