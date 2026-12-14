interface VercelReq {
  method?: string;
}

interface VercelRes {
  status: (code: number) => VercelRes;
  json: (data: unknown) => void;
}

export default function handler(_req: VercelReq, res: VercelRes) {
  const piApiKey = process.env.PI_API_KEY?.trim() || '';
  res.status(200).json({
    ok: true,
    service: 'africano-shop-api',
    piConfigured: piApiKey.length >= 20,
    timestamp: new Date().toISOString(),
  });
}
