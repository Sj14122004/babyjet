/** Reads a file the visitor picked in the browser. */
export async function readBase64(uri: string, file?: Blob): Promise<string> {
  const blob = file ?? (await (await fetch(uri)).blob());
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error ?? new Error('The file could not be read.'));
    reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '');
    reader.readAsDataURL(blob);
  });
}
