interface VercelReq {
  method?: string;
  body?: { paymentId?: string; txid?: string };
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

  const { paymentId, txid } = req.body ?? {};
  if (!paymentId || !txid) {
    res.status(400).json({ error: 'Missing paymentId or txid' });
    return;
  }

  const piApiKey = process.env.PI_API_KEY?.trim() || '';
  if (piApiKey.length < 20) {
    res.status(200).json({ completed: true, sandbox: true, paymentId, txid });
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
}
