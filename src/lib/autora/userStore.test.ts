import { describe, expect, it } from 'vitest';
import { favoriteDocId } from './userStore';

describe('favoriteDocId', () => {
  it('is stable per user and listing', () => {
    expect(favoriteDocId('u1', 'list-1')).toBe('u1_list-1');
  });
});
