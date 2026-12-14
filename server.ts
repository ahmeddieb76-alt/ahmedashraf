import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());

const validationFilePath = path.resolve(__dirname, 'public', 'validation-key.txt');

function readPublicValidationKey(): string {
  try {
    if (fs.existsSync(validationFilePath)) {
      const content = fs.readFileSync(validationFilePath, 'utf8').trim();
      if (content && !content.toLowerCase().includes('placeholder')) {
        return content;
      }
    }
  } catch {
    // ignore read error
  }
  return '';
}

function getValidPiApiKey(): string {
  const raw = process.env.PI_API_KEY?.trim() || '';
  return raw.length >= 20 ? raw : '';
}

const envCustomDomain = process.env.CUSTOM_DOMAIN?.trim() || '';
const envPaymentDomain = process.env.PAYMENT_DOMAIN?.trim() || '';
const envAppId = process.env.DEVELOPER_APP_ID?.trim() || '';
const envValidationKey = process.env.PI_VALIDATION_KEY?.trim() || '';

let domainConfig = {
  customDomain: envCustomDomain.includes('.') ? envCustomDomain : 'africanoshop.africa',
  paymentDomain: envPaymentDomain.includes('.') ? envPaymentDomain : 'pay.africanoshop.africa',
  developerAppId: envAppId.length >= 6 && envAppId !== '8855' ? envAppId : '',
  validationKey:
    readPublicValidationKey() || (envValidationKey.length >= 16 ? envValidationKey : ''),
  piSandbox: process.env.PI_SANDBOX !== 'false',
  webhookEndpoint: '/api/escrow/webhook',
  supportedRegions: ['EG', 'NG', 'KE', 'MA'],
};

const stolenRegistry = new Set([
  'SN-STOLEN-9981',
  'PF3X-STOLEN-004',
  'C02Z-REPORTED-77',
  'SONY-ALERT-4412',
]);

// Serve Pi Developer Portal domain verification file at root
app.get('/validation-key.txt', (_req, res) => {
  const fileKey = readPublicValidationKey();
  const activeKey = domainConfig.validationKey?.trim() || fileKey;
  if (activeKey) {
    res.type('text/plain').send(activeKey);
    return;
  }
  res.status(404).type('text/plain').send('Validation key not configured');
});

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'africano-shop-api',
    piConfigured: Boolean(getValidPiApiKey()),
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/domain-config', (_req, res) => {
  res.json({
    ...domainConfig,
    piApiKeyConfigured: Boolean(getValidPiApiKey()),
  });
});

app.post('/api/domain-config', (req, res) => {
  const { customDomain, paymentDomain, developerAppId, validationKey, piSandbox } =
    req.body ?? {};
  if (typeof customDomain === 'string' && customDomain.trim()) {
    domainConfig.customDomain = customDomain.trim();
  }
  if (typeof paymentDomain === 'string' && paymentDomain.trim()) {
    domainConfig.paymentDomain = paymentDomain.trim();
  }
  if (typeof developerAppId === 'string') {
    domainConfig.developerAppId = developerAppId.trim();
  }
  if (typeof validationKey === 'string' && validationKey.trim()) {
    domainConfig.validationKey = validationKey.trim();
    try {
      fs.writeFileSync(validationFilePath, domainConfig.validationKey, 'utf8');
    } catch {
      // ignore write error
    }
  }
  if (typeof piSandbox === 'boolean') {
    domainConfig.piSandbox = piSandbox;
  }
  res.json({
    updated: true,
    config: {
      ...domainConfig,
      piApiKeyConfigured: Boolean(getValidPiApiKey()),
    },
  });
});

// Pi Network User Authentication Callback
app.post('/api/pi/auth', async (req, res) => {
  const { uid, username, accessToken } = req.body ?? {};
  if (!uid || !username) {
    res.status(400).json({ error: 'Missing Pi user uid or username' });
    return;
  }

  if (accessToken && getValidPiApiKey()) {
    try {
      const verifyRes = await fetch('https://api.minepi.com/v2/me', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!verifyRes.ok) {
        res.status(401).json({ error: 'Invalid Pi access token' });
        return;
      }
    } catch {
      // Allow graceful handling if network restricted
    }
  }

  res.json({ authenticated: true, uid, username });
});

// Pi Network Server-Side Payment Approval
app.post('/api/pi/approve', async (req, res) => {
  const { paymentId } = req.body ?? {};
  if (!paymentId) {
    res.status(400).json({ error: 'Missing paymentId' });
    return;
  }

  const piApiKey = getValidPiApiKey();
  if (!piApiKey) {
    res.json({ approved: true, sandbox: true, paymentId });
    return;
  }

  try {
    const apiRes = await fetch(
      `https://api.minepi.com/v2/payments/${encodeURIComponent(paymentId)}/approve`,
      {
        method: 'POST',
        headers: {
          Authorization: `Key ${piApiKey}`,
          'Content-Type': 'application/json',
        },
      }
    );
    const data = await apiRes.json();
    res.status(apiRes.status).json(data);
  } catch (err) {
    res.status(502).json({
      error: 'Failed to reach Pi Platform API',
      detail: err instanceof Error ? err.message : 'Unknown error',
    });
  }
});

// Pi Network Server-Side Payment Completion
app.post('/api/pi/complete', async (req, res) => {
  const { paymentId, txid } = req.body ?? {};
  if (!paymentId || !txid) {
    res.status(400).json({ error: 'Missing paymentId or txid' });
    return;
  }

  const piApiKey = getValidPiApiKey();
  if (!piApiKey) {
    res.json({ completed: true, sandbox: true, paymentId, txid });
    return;
  }

  try {
    const apiRes = await fetch(
      `https://api.minepi.com/v2/payments/${encodeURIComponent(paymentId)}/complete`,
      {
        method: 'POST',
        headers: {
          Authorization: `Key ${piApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ txid }),
      }
    );
    const data = await apiRes.json();
    res.status(apiRes.status).json(data);
  } catch (err) {
    res.status(502).json({
      error: 'Failed to complete Pi payment',
      detail: err instanceof Error ? err.message : 'Unknown error',
    });
  }
});

app.get('/api/passport/verify/:serial', (req, res) => {
  const serial = String(req.params.serial || '').trim().toUpperCase();
  const flagged = stolenRegistry.has(serial);
  res.json({
    serial,
    stolenCheck: flagged ? 'flagged' : 'clean',
    checkedAt: new Date().toISOString(),
  });
});

app.post('/api/escrow/webhook', (req, res) => {
  const { provider, reference, status, amount } = req.body ?? {};
  if (!provider || !reference) {
    res.status(400).json({ error: 'Missing provider or reference' });
    return;
  }
  res.json({
    acknowledged: true,
    provider,
    reference,
    status: status || 'held_in_escrow',
    amount: Number(amount) || 0,
    receivedAt: new Date().toISOString(),
  });
});

async function startServer() {
  const distDir = path.resolve(__dirname, 'dist');
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(distDir);

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Africano Shop server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
