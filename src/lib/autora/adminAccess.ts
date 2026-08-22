export function parseAllowlist(raw: string | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

export function isAdminAccount(
  account: { email: string | null; uid: string },
  allowlist: string[],
): boolean {
  if (allowlist.length === 0) return false;
  const email = account.email?.trim().toLowerCase() ?? '';
  const uid = account.uid.trim().toLowerCase();
  if (email && allowlist.includes(email)) return true;
  if (uid && allowlist.includes(uid)) return true;
  return false;
}
