export type AgentStatus = 'Draft' | 'Testing' | 'Live' | 'Retired';

export const LIFECYCLE_ORDER: readonly AgentStatus[] = [
  'Draft',
  'Testing',
  'Live',
  'Retired',
] as const;

export const ALLOWED_TRANSITIONS: Record<AgentStatus, readonly AgentStatus[]> = {
  Draft: ['Testing'],
  Testing: ['Live'],
  Live: ['Retired'],
  Retired: [],
};

export function isValidTransition(from: AgentStatus, to: AgentStatus): boolean {
  return ALLOWED_TRANSITIONS[from].includes(to);
}

export function getParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? '';
  return value ?? '';
}

export function getQueryString(value: unknown): string {
  if (typeof value === 'string') return value.trim();
  if (Array.isArray(value) && typeof value[0] === 'string') return value[0].trim();
  return '';
}
