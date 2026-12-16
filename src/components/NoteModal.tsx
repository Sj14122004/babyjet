import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '@/context/PreferencesContext';
import { noteSchema, requiredReasonSchema } from '@/schemas/checkout';
import { radius, spacing } from '@/theme';
import { AppText } from './ui/AppText';
import { Button } from './ui/Button';
import { TextField } from './ui/TextField';

interface Props {
  visible: boolean;
  title: string;
  label: string;
  confirmLabel: string;
  required?: boolean;
  danger?: boolean;
  busy?: boolean;
  onSubmit: (note: string) => void;
  onCancel: () => void;
}

/** A small prompt for a reason or note (Alert.prompt does not exist on Android). */
export function NoteModal(props: Props) {
  const p = useTheme();
  return (
    <Modal visible={props.visible} transparent animationType="fade" onRequestClose={props.onCancel}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={[styles.backdrop, { backgroundColor: p.overlay }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={props.onCancel} accessibilityLabel="Close" />
        {/* The sheet only exists while the modal is open, so its text starts empty every time. */}
        <NoteSheet {...props} />
      </KeyboardAvoidingView>
    </Modal>
  );
}

function NoteSheet({ title, label, confirmLabel, required, danger, busy, onSubmit, onCancel }: Props) {
  const p = useTheme();
  const [value, setValue] = useState('');
  const [error, setError] = useState<string>();

  const submit = () => {
    const result = (required ? requiredReasonSchema : noteSchema).safeParse(value);
    if (!result.success) return setError(result.error.issues[0]?.message);
    onSubmit(result.data);
  };

  return (
    <View style={[styles.sheet, { backgroundColor: p.surface }]}>
      <AppText variant="heading">{title}</AppText>
      <TextField
        label={label}
        value={value}
        onChangeText={(v) => {
          setValue(v);
          setError(undefined);
        }}
        error={error}
        multiline
        maxLength={200}
        autoFocus
      />
      <View style={styles.actions}>
        <Button title="Cancel" variant="ghost" onPress={onCancel} style={styles.flex} disabled={busy} />
        <Button title={confirmLabel} variant={danger ? 'danger' : 'primary'} onPress={submit} loading={busy} style={styles.flex} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'center', padding: spacing.lg },
  sheet: { width: '100%', maxWidth: 480, alignSelf: 'center', borderRadius: radius.lg, padding: spacing.lg, gap: spacing.md },
  actions: { flexDirection: 'row', gap: spacing.sm },
  flex: { flex: 1 },
});
