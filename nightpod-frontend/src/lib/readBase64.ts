import { File as DeviceFile } from 'expo-file-system';

/** Reads a picked file on a phone. The website uses readBase64.web.ts. */
export const readBase64 = (uri: string, _file?: Blob): Promise<string> => new DeviceFile(uri).base64();
