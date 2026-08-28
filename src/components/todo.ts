import { getTodos } from '../storage';

export function renderTodoPanel(): string {
  const todos = getTodos();

  const todoItems = todos.length === 0
    ? `<div class="flex flex-col items-center justify-center py-12 text-morandi-border">
        <svg class="w-10 h-10 mb-2 text-morandi-dim/40" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
        </svg>
        <p class="text-xs">暂无待办</p>
       </div>`
    : todos
        .map(
          (t) => `
        <div class="todo-item group flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-morandi-surface/50 transition-colors duration-200 cursor-grab active:cursor-grabbing" draggable="true" data-todo-id="${t.id}">
          <button class="toggle-todo flex-shrink-0 w-4 h-4 rounded border-2 flex items-center justify-center transition-colors duration-200 ${
            t.completed
              ? 'bg-morandi-sage/20 border-morandi-sage text-morandi-sage'
              : 'border-morandi-border hover:border-morandi-rose'
          }" data-id="${t.id}">
            ${t.completed ? '<svg class="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>' : ''}
          </button>
          <span class="flex-1 text-sm text-morandi-text truncate ${t.completed ? 'line-through text-morandi-dim' : ''}">${escapeHtml(t.title)}</span>
          <button class="delete-todo p-1 rounded text-morandi-dim/0 group-hover:text-morandi-dim hover:text-morandi-dusty transition-colors duration-200" data-id="${t.id}">
            <svg class="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>`,
        )
        .join('');

  return `
    <div id="todo-drop-zone" class="flex flex-col h-full">
      <div class="flex items-center justify-between px-4 py-3 border-b border-morandi-border/40">
        <div class="flex items-center gap-2">
          <svg class="w-4 h-4 text-morandi-rose" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
          </svg>
          <h3 class="text-sm font-semibold text-morandi-text">待办事项</h3>
        </div>
        <span class="text-xs text-morandi-dim">${todos.filter((t) => !t.completed).length} 待完成</span>
      </div>
      <div class="flex-1 overflow-y-auto custom-scrollbar px-2 py-2 space-y-0.5">
        ${todoItems}
      </div>
      <div class="px-3 py-2.5 border-t border-morandi-border/40">
        <form id="todo-form" class="flex gap-2">
          <input type="text" id="todo-input"
            class="flex-1 px-2.5 py-1.5 text-sm bg-morandi-surface/40 border border-morandi-border/40 rounded-lg text-morandi-text placeholder-morandi-dim focus:outline-none focus:border-morandi-rose/50 transition-colors duration-200"
            placeholder="添加待办..." />
          <button type="submit" class="px-3 py-1.5 text-sm font-medium text-morandi-rose bg-morandi-rose/10 hover:bg-morandi-rose/20 rounded-lg transition-colors duration-200">
            添加
          </button>
        </form>
      </div>
    </div>
  `;
}

function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

export function bindTodoEvents(
  onAdd: (title: string) => void,
  onToggle: (id: string) => void,
  onDelete: (id: string) => void,
): void {
  const form = document.getElementById('todo-form');
  const input = document.getElementById('todo-input') as HTMLInputElement | null;

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = input?.value.trim();
    if (val) {
      onAdd(val);
      if (input) input.value = '';
    }
  });

  document.querySelectorAll('.toggle-todo').forEach((el) => {
    el.addEventListener('click', () => {
      const id = (el as HTMLElement).dataset.id;
      if (id) onToggle(id);
    });
  });

  document.querySelectorAll('.delete-todo').forEach((el) => {
    el.addEventListener('click', () => {
      const id = (el as HTMLElement).dataset.id;
      if (id) onDelete(id);
    });
  });

  // Drag events
  document.querySelectorAll('.todo-item').forEach((el) => {
    el.addEventListener('dragstart', (e) => {
      const dragEvent = e as DragEvent;
      const todoId = (el as HTMLElement).dataset.todoId;
      if (todoId && dragEvent.dataTransfer) {
        dragEvent.dataTransfer.setData('text/plain', todoId);
        dragEvent.dataTransfer.effectAllowed = 'move';
        (el as HTMLElement).classList.add('opacity-40');
      }
    });
    el.addEventListener('dragend', () => {
      (el as HTMLElement).classList.remove('opacity-40');
    });
  });
}

export function bindTodoDropZone(
  onDropEvent: (eventId: string) => void,
): void {
  const zone = document.getElementById('todo-drop-zone');
  if (!zone) return;

  zone.addEventListener('dragover', (e) => {
    const dragEvent = e as DragEvent;
    if (dragEvent.dataTransfer?.types.includes('application/event')) {
      e.preventDefault();
      dragEvent.dataTransfer.dropEffect = 'move';
      zone.classList.add('ring-2', 'ring-morandi-rose/50', 'bg-morandi-rose/5');
    }
  });

  zone.addEventListener('dragleave', (e) => {
    const related = (e as DragEvent).relatedTarget as Node | null;
    if (!zone.contains(related)) {
      zone.classList.remove('ring-2', 'ring-morandi-rose/50', 'bg-morandi-rose/5');
    }
  });

  zone.addEventListener('drop', (e) => {
    e.preventDefault();
    zone.classList.remove('ring-2', 'ring-morandi-rose/50', 'bg-morandi-rose/5');
    const eventId = (e as DragEvent).dataTransfer?.getData('application/event');
    if (eventId) {
      onDropEvent(eventId);
    }
  });
}
