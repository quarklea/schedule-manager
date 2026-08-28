import { getSupabaseClient } from './supabase-client';

export interface Event {
  id: string;
  title: string;
  date: string;
  is_completed: boolean;
  created_at: string;
  updated_at: string | null;
}

export interface Todo {
  id: string;
  title: string;
  is_completed: boolean;
  created_at: string;
  updated_at: string | null;
}

const client = getSupabaseClient();

// ============ Events CRUD ============

export async function getEvents(): Promise<Event[]> {
  const { data, error } = await client
    .from('events')
    .select('id, title, date, is_completed, created_at, updated_at')
    .order('created_at', { ascending: false });
  if (error) throw new Error(`查询日程失败: ${error.message}`);
  return (data || []) as Event[];
}

export async function getEventsByDate(date: string): Promise<Event[]> {
  const { data, error } = await client
    .from('events')
    .select('id, title, date, is_completed, created_at, updated_at')
    .eq('date', date)
    .order('created_at', { ascending: true });
  if (error) throw new Error(`查询日程失败: ${error.message}`);
  return (data || []) as Event[];
}

export async function addEvent(title: string, date: string): Promise<Event> {
  const { data, error } = await client
    .from('events')
    .insert({ title, date, is_completed: false })
    .select()
    .single();
  if (error) throw new Error(`添加日程失败: ${error.message}`);
  return data as Event;
}

export async function updateEvent(id: string, updates: Partial<Omit<Event, 'id' | 'created_at'>>): Promise<Event> {
  const { data, error } = await client
    .from('events')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  if (error) throw new Error(`更新日程失败: ${error.message}`);
  return data as Event;
}

export async function deleteEvent(id: string): Promise<void> {
  const { error } = await client
    .from('events')
    .delete()
    .eq('id', id);
  if (error) throw new Error(`删除日程失败: ${error.message}`);
}

export async function moveEvent(id: string, newDate: string): Promise<Event> {
  return updateEvent(id, { date: newDate });
}

export async function getEventCountByDate(date: string): Promise<number> {
  const { count, error } = await client
    .from('events')
    .select('*', { count: 'exact', head: true })
    .eq('date', date);
  if (error) throw new Error(`统计日程失败: ${error.message}`);
  return count || 0;
}

// ============ Todos CRUD ============

export async function getTodos(): Promise<Todo[]> {
  const { data, error } = await client
    .from('todos')
    .select('id, title, is_completed, created_at, updated_at')
    .order('created_at', { ascending: false });
  if (error) throw new Error(`查询待办失败: ${error.message}`);
  return (data || []) as Todo[];
}

export async function addTodo(title: string): Promise<Todo> {
  const { data, error } = await client
    .from('todos')
    .insert({ title, is_completed: false })
    .select()
    .single();
  if (error) throw new Error(`添加待办失败: ${error.message}`);
  return data as Todo;
}

export async function updateTodo(id: string, updates: Partial<Omit<Todo, 'id' | 'created_at'>>): Promise<Todo> {
  const { data, error } = await client
    .from('todos')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  if (error) throw new Error(`更新待办失败: ${error.message}`);
  return data as Todo;
}

export async function deleteTodo(id: string): Promise<void> {
  const { error } = await client
    .from('todos')
    .delete()
    .eq('id', id);
  if (error) throw new Error(`删除待办失败: ${error.message}`);
}
