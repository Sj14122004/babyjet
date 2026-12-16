// expo-secure-store is native-only. Browsers hide Set-Cookie, so on web only the "cookie jar" marker is
// ever stored here; the token itself stays in the HttpOnly cookie.
export const getItemAsync = async (key: string): Promise<string | null> => localStorage.getItem(key);
export const setItemAsync = async (key: string, value: string): Promise<void> => localStorage.setItem(key, value);
export const deleteItemAsync = async (key: string): Promise<void> => localStorage.removeItem(key);
