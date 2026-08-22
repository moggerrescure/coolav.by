import { describe, expect, it } from 'vitest';
import { shouldResumeChatAfterSignIn } from './chatSession';

describe('shouldResumeChatAfterSignIn', () => {
  it('opens the pending listing once after login', () => {
    expect(
      shouldResumeChatAfterSignIn({
        signedIn: true,
        hasPendingListing: true,
        chatAlreadyOpen: false,
      }),
    ).toBe(true);
  });

  it('must not reopen after the user closed the modal', () => {
    expect(
      shouldResumeChatAfterSignIn({
        signedIn: true,
        hasPendingListing: false,
        chatAlreadyOpen: false,
      }),
    ).toBe(false);
  });
});
