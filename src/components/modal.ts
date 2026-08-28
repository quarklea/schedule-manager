import type { ScheduleEvent } from '../types';

export function renderModal(event?: ScheduleEvent | null, dateStr?: string): string {
  const isEdit = !!event;
  const title = isEdit ? 'Edit Event' : 'New Event';

  return `
    <div id="modal-overlay" class="fixed inset-0 z-50 flex items-center justify-center p-4" style="background: rgba(0,0,0,0.6); backdrop-filter: blur(4px);">
      <div id="modal-content" class="w-full max-w-md rounded-xl bg-gray-900 border border-gray-800 shadow-2xl modal-enter">
        <div class="flex items-center justify-between px-6 py-4 border-b border-gray-800/60">
          <h3 class="text-base font-semibold text-gray-100">${title}</h3>
          <button id="modal-close" class="p-1.5 rounded-lg text-gray-500 hover:text-gray-300 hover:bg-gray-800 transition-colors duration-200">
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>
        <form id="event-form" class="p-6 space-y-4">
          <div>
            <label class="block text-xs font-medium text-gray-400 mb-1.5">Title</label>
            <input type="text" id="event-title" required value="${isEdit ? escapeAttr(event.title) : ''}"
              class="w-full px-3 py-2.5 text-sm bg-gray-800/60 border border-gray-700/60 rounded-lg text-gray-100 placeholder-gray-500 focus:outline-none focus:border-indigo-500/60 focus:ring-1 focus:ring-indigo-500/30 transition-colors duration-200"
              placeholder="Event title" />
          </div>
          <div>
            <label class="block text-xs font-medium text-gray-400 mb-1.5">Time</label>
            <input type="time" id="event-time" required value="${isEdit ? event.time : '09:00'}"
              class="w-full px-3 py-2.5 text-sm bg-gray-800/60 border border-gray-700/60 rounded-lg text-gray-100 focus:outline-none focus:border-indigo-500/60 focus:ring-1 focus:ring-indigo-500/30 transition-colors duration-200" />
          </div>
          <div>
            <label class="block text-xs font-medium text-gray-400 mb-1.5">Description</label>
            <textarea id="event-desc" rows="3"
              class="w-full px-3 py-2.5 text-sm bg-gray-800/60 border border-gray-700/60 rounded-lg text-gray-100 placeholder-gray-500 focus:outline-none focus:border-indigo-500/60 focus:ring-1 focus:ring-indigo-500/30 transition-colors duration-200 resize-none"
              placeholder="Optional description...">${isEdit ? escapeHtml(event.description) : ''}</textarea>
          </div>
          ${isEdit ? `
          <div class="flex items-center gap-3">
            <label class="text-xs font-medium text-gray-400">Status</label>
            <label class="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" id="event-completed" ${event.completed ? 'checked' : ''}
                class="w-4 h-4 rounded border-gray-600 bg-gray-800 text-indigo-500 focus:ring-indigo-500/30" />
              <span class="text-sm text-gray-300">Completed</span>
            </label>
          </div>` : ''}
          <div class="flex gap-3 pt-2">
            <button type="button" id="modal-cancel"
              class="flex-1 px-4 py-2.5 text-sm font-medium text-gray-400 bg-gray-800/60 hover:bg-gray-800 rounded-lg transition-colors duration-200">
              Cancel
            </button>
            <button type="submit"
              class="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-indigo-500 hover:bg-indigo-600 rounded-lg transition-colors duration-200">
              ${isEdit ? 'Save' : 'Create'}
            </button>
          </div>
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

function escapeAttr(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function bindModalEvents(
  onSubmit: (data: { title: string; time: string; description: string; completed: boolean }) => void,
  onClose: () => void,
): void {
  const overlay = document.getElementById('modal-overlay');
  const closeBtn = document.getElementById('modal-close');
  const cancelBtn = document.getElementById('modal-cancel');
  const form = document.getElementById('event-form');

  overlay?.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).id === 'modal-overlay') onClose();
  });
  closeBtn?.addEventListener('click', onClose);
  cancelBtn?.addEventListener('click', onClose);
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const titleEl = document.getElementById('event-title') as HTMLInputElement;
    const timeEl = document.getElementById('event-time') as HTMLInputElement;
    const descEl = document.getElementById('event-desc') as HTMLTextAreaElement;
    const completedEl = document.getElementById('event-completed') as HTMLInputElement | null;

    onSubmit({
      title: titleEl.value.trim(),
      time: timeEl.value,
      description: descEl.value.trim(),
      completed: completedEl?.checked ?? false,
    });
  });

  // Focus title input
  setTimeout(() => {
    (document.getElementById('event-title') as HTMLInputElement)?.focus();
  }, 100);
}
