import { describe, expect, it } from 'vitest';
import { isAdminAccount, parseAllowlist } from './adminAccess';

describe('parseAllowlist', () => {
  it('splits emails and uids, trims, lowercases emails', () => {
    expect(parseAllowlist('A@Mail.com,  uid-1,')).toEqual(['a@mail.com', 'uid-1']);
  });
});

describe('isAdminAccount', () => {
  const allow = parseAllowlist('owner@coolav.by,abc123uid');

  it('matches email case-insensitively', () => {
    expect(isAdminAccount({ email: 'Owner@CoolAV.by', uid: 'x' }, allow)).toBe(true);
  });

  it('matches uid', () => {
    expect(isAdminAccount({ email: 'other@x.by', uid: 'abc123uid' }, allow)).toBe(true);
  });

  it('rejects everyone else', () => {
    expect(isAdminAccount({ email: 'user@x.by', uid: 'zzz' }, allow)).toBe(false);
    expect(isAdminAccount({ email: null, uid: '' }, allow)).toBe(false);
  });
});
