export function shouldResumeChatAfterSignIn(input: {
  signedIn: boolean;
  hasPendingListing: boolean;
  chatAlreadyOpen: boolean;
}): boolean {
  return input.signedIn && input.hasPendingListing && !input.chatAlreadyOpen;
}
