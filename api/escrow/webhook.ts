interface VercelReq {
  method?: string;
  body?: { provider?: string; reference?: string; status?: string; amount?: number };
}

interface VercelRes {
  status: (code: number) => VercelRes;
  json: (data: unknown) => void;
}

export default function handler(req: VercelReq, res: VercelRes) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const { provider, reference, status, amount } = req.body ?? {};
  if (!provider || !reference) {
    res.status(400).json({ error: 'Missing provider or reference' });
    return;
  }

  res.status(200).json({
    acknowledged: true,
    provider,
    reference,
    status: status || 'held_in_escrow',
    amount: Number(amount) || 0,
    receivedAt: new Date().toISOString(),
  });
}
