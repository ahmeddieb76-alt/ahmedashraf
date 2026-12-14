interface VercelReq {
  method?: string;
  body?: { uid?: string; username?: string; accessToken?: string };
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

  const { uid, username, accessToken } = req.body ?? {};
  if (!uid || !username) {
    res.status(400).json({ error: 'Missing Pi user uid or username' });
    return;
  }

  const piApiKey = process.env.PI_API_KEY?.trim() || '';
  if (accessToken && piApiKey.length >= 20) {
    try {
      const verifyRes = await fetch('https://api.minepi.com/v2/me', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!verifyRes.ok) {
        res.status(401).json({ error: 'Invalid Pi access token' });
        return;
      }
    } catch {
      // Allow graceful handling if upstream is unreachable
    }
  }

  res.status(200).json({ authenticated: true, uid, username });
}
