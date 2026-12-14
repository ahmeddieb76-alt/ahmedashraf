interface VercelReq {
  method?: string;
  body?: { paymentId?: string };
}

interface VercelRes {
  status: (code: number) => VercelRes;
  json: (data: unknown) => void;
}

export default async function handler(req: VercelReq, res: VercelRes) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const { paymentId } = req.body ?? {};
  if (!paymentId) {
    res.status(400).json({ error: 'Missing paymentId' });
    return;
  }

  const piApiKey = process.env.PI_API_KEY?.trim() || '';
  if (piApiKey.length < 20) {
    res.status(200).json({ approved: true, sandbox: true, paymentId });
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
}
