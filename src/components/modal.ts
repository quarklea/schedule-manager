import type { ScheduleEvent } from '../types';

export function renderModal(event?: ScheduleEvent | null, dateStr?: string): string {
  const isEdit = !!event;
  const title = isEdit ? '编辑日程' : '新建日程';

  return `
    <div id="modal-overlay" class="fixed inset-0 z-50 flex items-center justify-center p-4" style="background: rgba(30,28,26,0.7); backdrop-filter: blur(4px);">
      <div id="modal-content" class="w-full max-w-md rounded-xl bg-morandi-bg border border-morandi-border shadow-2xl modal-enter">
        <div class="flex items-center justify-between px-6 py-4 border-b border-morandi-border/60">
          <h3 class="text-base font-semibold text-morandi-text">${title}</h3>
          <button id="modal-close" class="p-1.5 rounded-lg text-morandi-dim hover:text-morandi-muted hover:bg-morandi-surface transition-colors duration-200">
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>
        <form id="event-form" class="p-6 space-y-4">
          <div>
            <label class="block text-xs font-medium text-morandi-dim mb-1.5">标题</label>
            <input type="text" id="event-title" required value="${isEdit ? escapeAttr(event.title) : ''}"
              class="w-full px-3 py-2.5 text-sm bg-morandi-surface/60 border border-morandi-border/60 rounded-lg text-morandi-text placeholder-morandi-dim focus:outline-none focus:border-morandi-rose/60 focus:ring-1 focus:ring-morandi-rose/30 transition-colors duration-200"
              placeholder="请输入标题" />
          </div>
          <div>
            <label class="block text-xs font-medium text-morandi-dim mb-1.5">时间</label>
            <input type="time" id="event-time" required value="${isEdit ? event.time : '09:00'}"
              class="w-full px-3 py-2.5 text-sm bg-morandi-surface/60 border border-morandi-border/60 rounded-lg text-morandi-text focus:outline-none focus:border-morandi-rose/60 focus:ring-1 focus:ring-morandi-rose/30 transition-colors duration-200" />
          </div>
          <div>
            <label class="block text-xs font-medium text-morandi-dim mb-1.5">描述</label>
            <textarea id="event-desc" rows="3"
              class="w-full px-3 py-2.5 text-sm bg-morandi-surface/60 border border-morandi-border/60 rounded-lg text-morandi-text placeholder-morandi-dim focus:outline-none focus:border-morandi-rose/60 focus:ring-1 focus:ring-morandi-rose/30 transition-colors duration-200 resize-none"
              placeholder="可选描述信息...">${isEdit ? escapeHtml(event.description) : ''}</textarea>
          </div>
          ${isEdit ? `
          <div class="flex items-center gap-3">
            <label class="text-xs font-medium text-morandi-dim">状态</label>
            <label class="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" id="event-completed" ${event.completed ? 'checked' : ''}
                class="w-4 h-4 rounded border-morandi-border bg-morandi-surface text-morandi-rose focus:ring-morandi-rose/30" />
              <span class="text-sm text-morandi-muted">已完成</span>
            </label>
          </div>` : ''}
          <div class="flex gap-3 pt-2">
            <button type="button" id="modal-cancel"
              class="flex-1 px-4 py-2.5 text-sm font-medium text-morandi-dim bg-morandi-surface/60 hover:bg-morandi-surface rounded-lg transition-colors duration-200">
              取消
            </button>
            <button type="submit"
              class="flex-1 px-4 py-2.5 text-sm font-medium text-morandi-bg bg-morandi-rose hover:bg-morandi-sand rounded-lg transition-colors duration-200">
              ${isEdit ? '保存' : '创建'}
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
