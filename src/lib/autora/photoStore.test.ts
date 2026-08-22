import { describe, expect, it } from 'vitest';
import { listingPhotoPath } from './photoStore';

describe('listingPhotoPath', () => {
  it('nests under the seller uid', () => {
    expect(listingPhotoPath('uid-1', 'user-car-9', 0)).toBe('autora/uid-1/listings/user-car-9/0.jpg');
  });
});
