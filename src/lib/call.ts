import { Linking } from 'react-native';
import { showAlert } from './alert';
import { isDialable, sanitizePhone } from './phone';

/** Opens the phone dialler. Never dials silently: the user still has to press call. */
export async function callNumber(raw: string | undefined | null): Promise<void> {
  if (!isDialable(raw)) {
    showAlert('No number available', 'There is no phone number to call.');
    return;
  }
  try {
    await Linking.openURL(`tel:${sanitizePhone(raw)}`);
  } catch {
    showAlert('Calling is not available', 'This device cannot place phone calls.');
  }
}
