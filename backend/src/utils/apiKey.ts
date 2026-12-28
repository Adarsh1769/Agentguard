import crypto from 'crypto';

export function generateMockApiKey(prefix = 'ag_live'): string {
  const token = crypto.randomBytes(16).toString('hex');
  return `${prefix}_${token}`;
}

export function maskApiKey(key: string): string {
  if (!key || key === 'REVOKED') return key;
  if (key.length <= 12) return '****';
  return `${key.slice(0, 8)}...${key.slice(-4)}`;
}
