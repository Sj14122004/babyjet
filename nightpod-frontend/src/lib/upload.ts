import * as DocumentPicker from 'expo-document-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { readBase64 } from './readBase64';

export interface PickedFile {
  name: string;
  base64: string;
}

/** The server accepts 3 MB. Base64 text is a third longer than the file. */
const MAX_BYTES = 3 * 1024 * 1024;
const MAX_BASE64 = Math.floor((MAX_BYTES * 4) / 3);
const MAX_SIDE = 1600;

const strip = (v: string): string => v.replace(/^data:[^,]*,/, '');

/** Lets someone choose a picture and shrinks it, so phone photos upload quickly. Returns null when they cancel. */
export async function pickPicture(): Promise<PickedFile | null> {
  const picked = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 });
  const asset = picked.canceled ? undefined : picked.assets[0];
  if (!asset) return null;

  const job = ImageManipulator.manipulate(asset.uri);
  if (Math.max(asset.width, asset.height) > MAX_SIDE) job.resize(asset.width >= asset.height ? { width: MAX_SIDE } : { height: MAX_SIDE });
  const image = await job.renderAsync();
  let base64 = strip((await image.saveAsync({ format: SaveFormat.WEBP, compress: 0.85, base64: true })).base64 ?? '');
  // Safari cannot write WebP and returns a much larger PNG.
  if (base64.length > MAX_BASE64) base64 = strip((await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.8, base64: true })).base64 ?? '');
  if (!base64) throw new Error('This picture could not be read. Try a JPG or PNG.');
  return { name: asset.fileName ?? 'picture', base64 };
}

/** Lets someone choose a PDF of up to 3 MB. Returns null when they cancel. */
export async function pickPdf(): Promise<PickedFile | null> {
  const picked = await DocumentPicker.getDocumentAsync({ type: 'application/pdf', base64: false });
  const asset = picked.canceled ? undefined : picked.assets[0];
  if (!asset) return null;
  if ((asset.size ?? 0) > MAX_BYTES) throw new Error('The file is larger than 3 MB. Choose a smaller one.');
  const base64 = await readBase64(asset.uri, asset.file);
  if (!base64.startsWith('JVBERi')) throw new Error('That is not a PDF file. Save your CV as a PDF and try again.');
  return { name: asset.name, base64 };
}
