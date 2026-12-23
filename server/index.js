import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { agentmailRouter, agentmailWebhook, isAgentMailConfigured } from './agentmail.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const app = express();
const rawPort = process.env.SERVER_PORT || process.env.PORT;
const PORT = rawPort && Number(rawPort) > 0 ? Number(rawPort) : 3001;
const NODE_ENV = process.env.NODE_ENV || 'development';
const IS_PROD = NODE_ENV === 'production';

// ---- Config ----
const MAKE = {
  communication: process.env.MAKE_WEBHOOK_COMMUNICATION || '',
  ai: process.env.MAKE_WEBHOOK_AI || '',
  data: process.env.MAKE_WEBHOOK_DATA || '',
};
const MAKE_API_KEY = process.env.MAKE_API_KEY || '';
const SHARED_SECRET = process.env.WEBHOOK_SHARED_SECRET || '';
const MAKE_TIMEOUT = Number(process.env.MAKE_REQUEST_TIMEOUT_MS || 30000);

const allowedOrigins = (process.env.ALLOWED_ORIGINS || 'http://127.0.0.1:5173,http://localhost:5173')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

// ---- Middleware ----
app.use(helmet({ contentSecurityPolicy: false }));
app.use(compression());

// AgentMail webhook needs the raw body for Svix signature verification
app.post('/api/agentmail/webhook', express.raw({ type: 'application/json', limit: '2mb' }), agentmailWebhook);

app.use(express.json({ limit: '1mb' }));
app.use(morgan(IS_PROD ? 'combined' : 'dev'));

app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin) return cb(null, true); // same-origin / curl
      if (allowedOrigins.includes(origin)) return cb(null, true);
      return cb(new Error('Not allowed by CORS'));
    },
    credentials: false,
  })
);

const limiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS || 60000),
  max: Number(process.env.RATE_LIMIT_MAX || 30),
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many requests. Please try again later.' },
});
app.use('/api/', limiter);
app.use('/api/agentmail', agentmailRouter);

// ---- Idempotency cache (in-memory, best-effort) ----
const idempotencyCache = new Map();
const IDEMPOTENCY_TTL = 10 * 60 * 1000;
function getCached(key) {
  const entry = idempotencyCache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.ts > IDEMPOTENCY_TTL) {
    idempotencyCache.delete(key);
    return null;
  }
  return entry.result;
}
function setCached(key, result) {
  idempotencyCache.set(key, { ts: Date.now(), result });
  // prune
  if (idempotencyCache.size > 1000) {
    const first = idempotencyCache.keys().next().value;
    idempotencyCache.delete(first);
  }
}

// ---- Helpers ----
function isConfigured(url) {
  if (!url) return false;
  if (url.startsWith('https://')) return true;
  // allow local testing against a mock webhook
  return /https?:\/\/(127\.0\.0\.1|localhost)/.test(url);
}

function buildHeaders() {
  const h = { 'Content-Type': 'application/json' };
  if (MAKE_API_KEY) h['x-make-apikey'] = MAKE_API_KEY;
  if (SHARED_SECRET) h['x-webhook-secret'] = SHARED_SECRET;
  return h;
}

async function callMake(webhookUrl, payload) {
  if (!isConfigured(webhookUrl)) {
    const err = new Error('Automation is not configured on the server. Missing Make.com webhook URL.');
    err.code = 'NOT_CONFIGURED';
    throw err;
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), MAKE_TIMEOUT);
  try {
    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: buildHeaders(),
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    const text = await res.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = { raw: text };
    }
    if (!res.ok) {
      const err = new Error(
        data && data.error ? data.error : `Make.com returned ${res.status}`
      );
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return { status: res.status, data };
  } catch (e) {
    if (e.name === 'AbortError') {
      const err = new Error('Automation timed out. Please try again.');
      err.code = 'TIMEOUT';
      throw err;
    }
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

function fail(res, status, message, code) {
  return res.status(status).json({ success: false, error: message, code });
}

// Make.com webhooks reply with plain "Accepted" by default. Turn that into a
// clean result so the UI does not show a raw token.
function normalizeResult(makeData, fallback) {
  const isAccepted = (v) => typeof v === 'string' && v.trim().toLowerCase() === 'accepted';
  if (!makeData) return { status: 'accepted', message: fallback };
  if (isAccepted(makeData.raw) || isAccepted(makeData)) {
    return { status: 'accepted', message: fallback };
  }
  return makeData;
}

// ---- Schemas ----
const emailSchema = z.string().email().max(254);
const contactSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: emailSchema,
  subject: z.string().trim().min(1).max(200),
  message: z.string().trim().min(1).max(5000),
  idempotencyKey: z.string().max(128).optional(),
});

const autoReplySchema = z.object({
  email: emailSchema,
  message: z.string().trim().min(1).max(5000),
  tone: z.enum(['professional', 'friendly', 'concise']).optional().default('professional'),
  idempotencyKey: z.string().max(128).optional(),
});

const aiSchema = z.object({
  operation: z.enum(['summarize', 'write', 'improve']),
  text: z.string().trim().min(1).max(20000),
  options: z
    .object({
      length: z.enum(['short', 'medium', 'long']).optional(),
      tone: z.string().max(60).optional(),
      language: z.string().max(40).optional(),
    })
    .optional()
    .default({}),
  idempotencyKey: z.string().max(128).optional(),
});

const sheetsSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: emailSchema,
  phone: z.string().trim().max(40).optional().default(''),
  company: z.string().trim().max(120).optional().default(''),
  notes: z.string().trim().max(2000).optional().default(''),
  idempotencyKey: z.string().max(128).optional(),
});

const taskSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(2000).optional().default(''),
  priority: z.enum(['low', 'medium', 'high']).default('medium'),
  dueDate: z.string().trim().max(40).optional().default(''),
  assignee: z.string().trim().max(120).optional().default(''),
  idempotencyKey: z.string().max(128).optional(),
});

const dataProcessSchema = z.object({
  records: z.array(z.record(z.any())).min(1).max(50),
  idempotencyKey: z.string().max(128).optional(),
});

function withIdempotency(key, handler) {
  return async (req, res) => {
    const cacheKey = key ? `${key}:${req.body?.idempotencyKey || ''}` : null;
    // only cache when client provides a key
    const clientKey = req.body?.idempotencyKey;
    if (clientKey) {
      const cacheHit = getCached(`${key}:${clientKey}`);
      if (cacheHit) {
        return res.json({ ...cacheHit, duplicate: true });
      }
    }
    try {
      const result = await handler(req, res);
      if (clientKey && result && result.success) {
        setCached(`${key}:${clientKey}`, result);
      }
      return res.json(result);
    } catch (e) {
      if (e && e.name === 'ZodError') {
        return fail(res, 400, 'Invalid input. Please check the form fields.', 'VALIDATION_ERROR');
      }
      console.error(`[${key}] error:`, e.message);
      const status = e.status || 500;
      const code = e.code || 'MAKE_ERROR';
      let message = 'Automation failed. Please try again.';
      if (code === 'NOT_CONFIGURED') message = 'This automation is not configured yet. Add the Make.com webhook URL in server settings.';
      if (code === 'TIMEOUT') message = 'The automation took too long. Please try again.';
      if (status >= 400 && status < 500 && e.data && e.data.error) message = e.data.error;
      return fail(res, status >= 500 ? 502 : status, message, code);
    }
  };
}

// ---- Routes ----
app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    service: 'flow-mate-backend',
    configured: {
      communication: isConfigured(MAKE.communication),
      ai: isConfigured(MAKE.ai),
      data: isConfigured(MAKE.data),
      agentmail: isAgentMailConfigured(),
    },
  });
});

app.post(
  '/api/communication/contact',
  withIdempotency('communication:contact', async (req, res) => {
    const data = contactSchema.parse(req.body);
    const submissionId = data.idempotencyKey || randomUUID();
    const payload = {
      type: 'contact',
      submissionId,
      timestamp: new Date().toISOString(),
      name: data.name,
      email: data.email,
      subject: data.subject,
      message: data.message,
    };
    const { data: makeData } = await callMake(MAKE.communication, payload);
    return {
      success: true,
      submissionId,
      result: normalizeResult(makeData, 'Request accepted by Make.com. The notification email will be sent.'),
    };
  })
);

// fix: ok() signature used above incorrectly? redefine usage below by not calling ok twice
// We'll instead just return res.json directly. The above ok() call is fine; remove duplicate.
// Actually remove the stray result variable usage by editing: keep only ok().

app.post(
  '/api/communication/auto-reply',
  withIdempotency('communication:auto-reply', async (req, res) => {
    const data = autoReplySchema.parse(req.body);
    const submissionId = data.idempotencyKey || randomUUID();
    const payload = {
      type: 'auto_reply',
      submissionId,
      timestamp: new Date().toISOString(),
      email: data.email,
      message: data.message,
      tone: data.tone,
    };
    const { data: makeData } = await callMake(MAKE.communication, payload);
    return {
      success: true,
      submissionId,
      result: normalizeResult(makeData, 'Auto-reply request accepted by Make.com.'),
    };
  })
);

app.post(
  '/api/ai/process',
  withIdempotency('ai:process', async (req, res) => {
    const data = aiSchema.parse(req.body);
    const submissionId = data.idempotencyKey || randomUUID();
    const payload = {
      type: 'ai',
      operation: data.operation,
      submissionId,
      timestamp: new Date().toISOString(),
      text: data.text,
      options: data.options,
    };
    const { data: makeData } = await callMake(MAKE.ai, payload);
    return {
      success: true,
      submissionId,
      result: normalizeResult(makeData, 'AI request accepted by Make.com.'),
    };
  })
);

app.post(
  '/api/data/sheets',
  withIdempotency('data:sheets', async (req, res) => {
    const data = sheetsSchema.parse(req.body);
    const submissionId = data.idempotencyKey || randomUUID();
    const payload = {
      type: 'sheets',
      submissionId,
      timestamp: new Date().toISOString(),
      name: data.name,
      email: data.email,
      phone: data.phone,
      company: data.company,
      notes: data.notes,
    };
    const { data: makeData } = await callMake(MAKE.data, payload);
    return {
      success: true,
      submissionId,
      result: normalizeResult(makeData, 'Row creation request accepted by Make.com.'),
    };
  })
);

app.post(
  '/api/data/task',
  withIdempotency('data:task', async (req, res) => {
    const data = taskSchema.parse(req.body);
    const submissionId = data.idempotencyKey || randomUUID();
    const payload = {
      type: 'task',
      submissionId,
      timestamp: new Date().toISOString(),
      title: data.title,
      description: data.description,
      priority: data.priority,
      dueDate: data.dueDate,
      assignee: data.assignee,
    };
    const { data: makeData } = await callMake(MAKE.data, payload);
    return {
      success: true,
      submissionId,
      result: normalizeResult(makeData, 'Task notification request accepted by Make.com.'),
    };
  })
);

app.post(
  '/api/data/process',
  withIdempotency('data:process', async (req, res) => {
    const data = dataProcessSchema.parse(req.body);
    const submissionId = data.idempotencyKey || randomUUID();
    const payload = {
      type: 'data_process',
      submissionId,
      timestamp: new Date().toISOString(),
      records: data.records,
    };
    const { data: makeData } = await callMake(MAKE.data, payload);
    return {
      success: true,
      submissionId,
      result: normalizeResult(makeData, 'Data processing request accepted by Make.com.'),
    };
  })
);

// Zod error handler
app.use((err, _req, res, _next) => {
  if (err && err.name === 'ZodError') {
    return res.status(400).json({ success: false, error: 'Invalid input. Please check the form fields.', code: 'VALIDATION_ERROR' });
  }
  if (err && err.message === 'Not allowed by CORS') {
    return res.status(403).json({ success: false, error: 'Origin not allowed.', code: 'CORS_ERROR' });
  }
  console.error('Unhandled error:', err);
  return res.status(500).json({ success: false, error: 'Internal server error.', code: 'INTERNAL_ERROR' });
});

// Serve frontend in production
if (IS_PROD) {
  app.use(express.static(path.join(ROOT, 'dist')));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(ROOT, 'dist', 'index.html'));
  });
}

app.listen(PORT, '127.0.0.1', () => {
  console.log(`FLOW-MATE backend listening on http://127.0.0.1:${PORT} (${NODE_ENV})`);
});
