import { StyleSheet, View, type KeyboardTypeOptions } from 'react-native';
import { useTheme } from '@/context/PreferencesContext';
import { radius, spacing, TOUCH } from '@/theme';
import type { Content, Field } from '@/types/cms';
import { AppText } from '../ui/AppText';
import { Button } from '../ui/Button';
import { Chip } from '../ui/Chip';
import { CircleButton } from '../ui/CircleButton';
import { TextField } from '../ui/TextField';
import { Toggle } from '../ui/Toggle';
import { ImageField } from './ImageField';

const KEYBOARD: Partial<Record<Field['type'], KeyboardTypeOptions>> = { email: 'email-address', phone: 'phone-pad', url: 'url', video: 'url', number: 'decimal-pad' };
const HINT: Partial<Record<Field['type'], string>> = {
  date: 'YYYY-MM-DD, for example 2026-12-31',
  url: 'Starts with https://',
  video: 'A YouTube or Vimeo link',
  link: 'A page such as /contact, or an address starting with https://',
};

/** A blank value for each field, for new entries. */
export const emptyContent = (fields: Field[]): Content => Object.fromEntries(fields.map((f) => [f.key, f.type === 'bool' ? false : f.type === 'list' ? [] : '']));

interface Props {
  fields: Field[];
  values: Content;
  onChange: (next: Content) => void;
}

/** Builds a form from the field list the server sends. The server checks every value again when it is saved. */
export function CmsForm({ fields, values, onChange }: Props) {
  return (
    <View style={styles.form}>
      {fields.map((f) => (
        <FieldInput key={f.key} field={f} value={values[f.key]} onChange={(v) => onChange({ ...values, [f.key]: v })} />
      ))}
    </View>
  );
}

function FieldInput({ field: f, value, onChange }: { field: Field; value: unknown; onChange: (v: unknown) => void }) {
  const p = useTheme();
  const label = f.required ? f.label : `${f.label} (optional)`;

  if (f.type === 'list') return <ListInput field={f} value={Array.isArray(value) ? (value as Content[]) : []} onChange={onChange} />;
  if (f.type === 'image') return <ImageField label={label} value={String(value ?? '')} onChange={onChange} hint={f.hint} />;
  if (f.type === 'bool') {
    return (
      <View style={styles.switch}>
        <AppText variant="label" style={styles.flex}>
          {f.label}
        </AppText>
        <Toggle value={value === true} onValueChange={onChange} accessibilityLabel={f.label} />
      </View>
    );
  }
  if (f.type === 'select') {
    return (
      <View style={styles.select}>
        <AppText variant="label">{label}</AppText>
        <View style={styles.chips}>
          {f.options?.map((o) => (
            <Chip key={o.value} label={o.label} selected={value === o.value} onPress={() => onChange(value === o.value && !f.required ? '' : o.value)} />
          ))}
        </View>
        {f.hint ? (
          <AppText variant="caption" muted>
            {f.hint}
          </AppText>
        ) : null}
      </View>
    );
  }
  const long = f.type === 'multiline' || f.type === 'rich';
  return (
    <View style={[styles.flat, { borderColor: p.border }]}>
      <TextField
        label={label}
        value={value === null || value === undefined ? '' : String(value)}
        onChangeText={onChange}
        hint={f.hint ?? HINT[f.type]}
        multiline={long}
        lines={f.type === 'rich' ? 14 : 4}
        maxLength={f.max}
        keyboardType={KEYBOARD[f.type]}
        autoCapitalize={['email', 'url', 'link', 'video', 'date'].includes(f.type) ? 'none' : undefined}
      />
    </View>
  );
}

function ListInput({ field: f, value, onChange }: { field: Field; value: Content[]; onChange: (v: Content[]) => void }) {
  const p = useTheme();
  const fields = f.fields ?? [];
  const item = f.itemLabel ?? 'item';
  const swap = (a: number, b: number) => {
    const next = [...value];
    [next[a], next[b]] = [next[b]!, next[a]!];
    onChange(next);
  };
  return (
    <View style={styles.select}>
      <AppText variant="heading">{f.label}</AppText>
      {value.map((entry, i) => (
        <View key={i} style={[styles.entry, { borderColor: p.border }]}>
          <View style={styles.switch}>
            <AppText variant="label" muted style={styles.flex}>
              {item[0]!.toUpperCase() + item.slice(1)} {i + 1}
            </AppText>
            <CircleButton icon="arrow-up" label={`Move ${f.itemLabel} ${i + 1} up`} size={38} disabled={i === 0} onPress={() => swap(i, i - 1)} />
            <CircleButton icon="arrow-down" label={`Move ${f.itemLabel} ${i + 1} down`} size={38} disabled={i === value.length - 1} onPress={() => swap(i, i + 1)} />
            <CircleButton icon="trash-outline" label={`Remove ${f.itemLabel} ${i + 1}`} size={38} onPress={() => onChange(value.filter((_, n) => n !== i))} />
          </View>
          <CmsForm fields={fields} values={entry} onChange={(next) => onChange(value.map((v, n) => (n === i ? next : v)))} />
        </View>
      ))}
      {value.length < (f.max ?? 20) ? <Button title={`Add ${f.itemLabel}`} variant="secondary" onPress={() => onChange([...value, emptyContent(fields)])} style={styles.start} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.xl },
  flat: {},
  flex: { flex: 1 },
  switch: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: TOUCH },
  select: { gap: spacing.md },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  entry: { borderWidth: 1, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.md },
  start: { alignSelf: 'flex-start' },
});
