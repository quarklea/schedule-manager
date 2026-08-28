export function formatDateStr(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}



export function isToday(dateStr: string): boolean {
  const now = new Date();
  return formatDateStr(now.getFullYear(), now.getMonth(), now.getDate()) === dateStr;
}

const WEEKDAYS = ['星期一', '星期二', '星期三', '星期四', '星期五', '星期六', '星期日'];
const MONTHS = [
  '1月', '2月', '3月', '4月', '5月', '6月',
  '7月', '8月', '9月', '10月', '11月', '12月',
];

export function getWeekdayLabels(): string[] {
  return [...WEEKDAYS];
}

export function getMonthName(month: number): string {
  return MONTHS[month];
}

/**
 * 获取月份第一天对应的周一优先日历中的列索引（0=周一 ... 6=周日）
 */
export function getFirstDayOfWeek(year: number, month: number): number {
  const jsDay = new Date(year, month, 1).getDay(); // 0=Sun ... 6=Sat
  return (jsDay + 6) % 7; // 转换为 0=Mon ... 6=Sun
}

export function formatDisplayDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  return `${weekdays[date.getDay()]}，${m}月${d}日`;
}

export function getTodayStr(): string {
  const now = new Date();
  return formatDateStr(now.getFullYear(), now.getMonth(), now.getDate());
}
