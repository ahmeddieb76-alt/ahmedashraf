export interface PiAuthUser {
  uid: string;
  username: string;
  accessToken: string;
}

interface PiSdk {
  init: (config: { version: string; sandbox?: boolean }) => void;
  authenticate: (
    scopes: string[],
    onIncompletePaymentFound?: (payment: unknown) => void
  ) => Promise<{
    accessToken: string;
    user: { uid: string; username: string };
  }>;
  createPayment: (
    paymentData: {
      amount: number;
      memo: string;
      metadata: Record<string, unknown>;
    },
    callbacks: {
      onReadyForServerApproval: (paymentId: string) => void;
      onReadyForServerCompletion: (paymentId: string, txid: string) => void;
      onCancel: (paymentId: string) => void;
      onError: (error: Error, payment?: unknown) => void;
    }
  ) => void;
}

declare global {
  interface Window {
    Pi?: PiSdk;
  }
}

let sdkInitialized = false;
let piAuthenticated = false;

export function isPiBrowserAvailable(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return Boolean(window.Pi) && ua.toLowerCase().includes('pibrowser');
}

export function hasPiSdkLoaded(): boolean {
  return typeof window !== 'undefined' && Boolean(window.Pi);
}

export function initPiSdk(sandbox = true): boolean {
  if (!hasPiSdkLoaded() || !window.Pi) return false;
  if (!sdkInitialized) {
    window.Pi.init({ version: '2.0', sandbox });
    sdkInitialized = true;
  }
  return true;
}

export async function authenticateWithPi(sandbox = true): Promise<PiAuthUser> {
  if (!initPiSdk(sandbox) || !window.Pi) {
    throw new Error('Pi SDK unavailable');
  }
  const auth = await window.Pi.authenticate(
    ['username', 'payments'],
    (_incomplete) => {
      // Incomplete payment callback handled by server if needed
    }
  );
  piAuthenticated = true;
  await fetch('/api/pi/auth', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      uid: auth.user.uid,
      username: auth.user.username,
      accessToken: auth.accessToken,
    }),
  }).catch(() => {});

  return {
    uid: auth.user.uid,
    username: auth.user.username,
    accessToken: auth.accessToken,
  };
}

export async function createPiEscrowPayment(params: {
  amountPi: number;
  memo: string;
  metadata: Record<string, unknown>;
  sandbox?: boolean;
}): Promise<{ paymentId: string; txid: string }> {
  const sandbox = params.sandbox ?? true;
  if (!initPiSdk(sandbox) || !window.Pi) {
    throw new Error('Pi Browser SDK not initialized');
  }
  if (!piAuthenticated) {
    await authenticateWithPi(sandbox);
  }

  return new Promise((resolve, reject) => {
    if (!window.Pi) {
      reject(new Error('Pi Browser SDK not initialized'));
      return;
    }

    window.Pi.createPayment(
      {
        amount: params.amountPi,
        memo: params.memo,
        metadata: params.metadata,
      },
      {
        onReadyForServerApproval: async (paymentId: string) => {
          try {
            const res = await fetch('/api/pi/approve', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ paymentId }),
            });
            if (!res.ok) throw new Error('Server approval failed');
          } catch (err) {
            reject(err);
          }
        },
        onReadyForServerCompletion: async (paymentId: string, txid: string) => {
          try {
            const res = await fetch('/api/pi/complete', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ paymentId, txid }),
            });
            if (!res.ok) throw new Error('Server completion failed');
            resolve({ paymentId, txid });
          } catch (err) {
            reject(err);
          }
        },
        onCancel: (_paymentId: string) => {
          reject(new Error('Payment cancelled by user'));
        },
        onError: (error: Error) => {
          reject(error);
        },
      }
    );
  });
}
