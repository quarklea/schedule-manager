import { Router } from 'express';
import * as db from '../src/storage/database/db-service';

const router = Router();

// ============ Events API ============

router.get('/api/events', async (req, res) => {
  try {
    const events = await db.getEvents();
    res.json({ success: true, data: events });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

router.get('/api/events/date/:date', async (req, res) => {
  try {
    const events = await db.getEventsByDate(req.params.date);
    res.json({ success: true, data: events });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

router.post('/api/events', async (req, res) => {
  try {
    const { title, date } = req.body;
    if (!title || !date) {
      return res.status(400).json({ success: false, error: '标题和日期不能为空' });
    }
    const event = await db.addEvent(title, date);
    res.json({ success: true, data: event });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

router.put('/api/events/:id', async (req, res) => {
  try {
    const event = await db.updateEvent(req.params.id, req.body);
    res.json({ success: true, data: event });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

router.delete('/api/events/:id', async (req, res) => {
  try {
    await db.deleteEvent(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

router.get('/api/events/count/:date', async (req, res) => {
  try {
    const count = await db.getEventCountByDate(req.params.date);
    res.json({ success: true, data: count });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// ============ Todos API ============

router.get('/api/todos', async (req, res) => {
  try {
    const todos = await db.getTodos();
    res.json({ success: true, data: todos });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

router.post('/api/todos', async (req, res) => {
  try {
    const { title } = req.body;
    if (!title) {
      return res.status(400).json({ success: false, error: '标题不能为空' });
    }
    const todo = await db.addTodo(title);
    res.json({ success: true, data: todo });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

router.put('/api/todos/:id', async (req, res) => {
  try {
    const todo = await db.updateTodo(req.params.id, req.body);
    res.json({ success: true, data: todo });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

router.delete('/api/todos/:id', async (req, res) => {
  try {
    await db.deleteTodo(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// ============ Legacy API ============

// API 路由示例
router.get('/api/hello', (req, res) => {
  res.json({
    message: 'Hello from Express + Vite!',
    timestamp: new Date().toISOString(),
  });
});

router.post('/api/data', (req, res) => {
  const requestData = req.body;
  res.json({
    success: true,
    data: requestData,
    receivedAt: new Date().toISOString(),
  });
});

// 健康检查接口
router.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    env: process.env.COZE_PROJECT_ENV,
    timestamp: new Date().toISOString(),
  });
});

export default router;
