import { getDownloadURL, ref, uploadString } from 'firebase/storage';
import { getFirebase } from './firebase';

export function listingPhotoPath(uid: string, listingId: string, index = 0): string {
  return `autora/${uid}/listings/${listingId}/${index}.jpg`;
}

export async function uploadListingPhoto(input: {
  uid: string;
  listingId: string;
  dataUrl: string;
  index?: number;
}): Promise<string> {
  const { storage } = getFirebase();
  const path = listingPhotoPath(input.uid, input.listingId, input.index ?? 0);
  const fileRef = ref(storage, path);
  await uploadString(fileRef, input.dataUrl, 'data_url');
  return getDownloadURL(fileRef);
}
