import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { errorMessage } from '@/api/client';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/PreferencesContext';
import { useLayout } from '@/hooks/useLayout';
import { useZodForm } from '@/hooks/useZodForm';
import { pickPdf, type PickedFile } from '@/lib/upload';
import { applicationSchema, contactSchema } from '@/schemas/site';
import { sendApplication, sendEnquiry } from '@/services/site.service';
import { radius, spacing } from '@/theme';
import { AppText } from '../ui/AppText';
import { Banner } from '../ui/Banner';
import { Button } from '../ui/Button';
import { Chip } from '../ui/Chip';
import { TextField } from '../ui/TextField';
import { TextLink } from './SiteLink';
import { Heading } from './SitePage';

/** A field people cannot see or reach. Spam robots fill it in, and the server then ignores the message. */
function FormTrap({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <View aria-hidden importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={styles.trap}>
      <TextInput value={value} onChangeText={onChange} autoComplete="off" tabIndex={-1} />
    </View>
  );
}

function Sent({ title, message, again }: { title: string; message: string; again: () => void }) {
  const p = useTheme();
  return (
    <View accessibilityRole="alert" style={[styles.form, { backgroundColor: p.surface }]}>
      <Ionicons name="checkmark-circle" size={44} color={p.success} />
      <Heading level={3}>{title}</Heading>
      <AppText>{message}</AppText>
      <Button title="Send another" variant="secondary" onPress={again} style={styles.start} />
    </View>
  );
}

const Privacy = () => (
  <View style={styles.privacy}>
    <AppText variant="small" muted>
      We use these details only to answer you.
    </AppText>
    <TextLink href="/privacy">Privacy policy</TextLink>
  </View>
);

export function ContactForm({ topics }: { topics: string[] }) {
  const p = useTheme();
  const { wide } = useLayout();
  const { user } = useAuth();
  const empty = { name: user?.name ?? '', email: user?.email ?? '', phone: user?.phone ?? '', topic: '', message: '' };
  const form = useZodForm(contactSchema, empty);
  const [trap, setTrap] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const submit = async () => {
    const data = form.validate();
    if (busy || !data) return;
    setBusy(true);
    setError(null);
    try {
      await sendEnquiry({ ...data, website: trap });
      form.setValues(empty);
      setSent(true);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (sent) return <Sent title="Message sent" message="Thank you. We will reply to the email address you gave us." again={() => setSent(false)} />;
  const v = form.values;
  return (
    <View role="form" aria-label="Contact form" style={[styles.form, { backgroundColor: p.surface }]}>
      <View style={wide ? styles.pair : styles.gap}>
        <View style={wide && styles.flex}>
          <TextField label="Name" value={v.name} onChangeText={(t) => form.setValue('name', t)} error={form.errors.name} autoComplete="name" maxLength={80} />
        </View>
        <View style={wide && styles.flex}>
          <TextField label="Email" value={v.email} onChangeText={(t) => form.setValue('email', t)} error={form.errors.email} autoComplete="email" keyboardType="email-address" autoCapitalize="none" />
        </View>
      </View>
      <TextField label="Phone (optional)" value={v.phone} onChangeText={(t) => form.setValue('phone', t)} error={form.errors.phone} autoComplete="tel" keyboardType="phone-pad" />
      <View style={styles.gapSm}>
        <AppText variant="label">What is it about?</AppText>
        <View style={styles.chips}>
          {topics.map((t) => (
            <Chip key={t} label={t} selected={v.topic === t} onPress={() => form.setValue('topic', t)} />
          ))}
        </View>
        {form.errors.topic ? (
          <AppText variant="caption" color={p.danger}>
            {form.errors.topic}
          </AppText>
        ) : null}
      </View>
      <TextField label="Message" value={v.message} onChangeText={(t) => form.setValue('message', t)} error={form.errors.message} multiline lines={6} maxLength={3000} />
      <FormTrap value={trap} onChange={setTrap} />
      {error ? <Banner tone="error" message={error} /> : null}
      <Button title="Send message" onPress={() => void submit()} loading={busy} style={wide && styles.start} />
      <Privacy />
    </View>
  );
}

/** Applies for one opening, or sends an open application when `job` is left out. */
export function ApplicationForm({ job }: { job?: { id: string; title: string } }) {
  const p = useTheme();
  const { wide } = useLayout();
  const { user } = useAuth();
  const empty = { name: user?.name ?? '', email: user?.email ?? '', phone: user?.phone ?? '', link: '', message: '' };
  const form = useZodForm(applicationSchema, empty);
  const [cv, setCv] = useState<PickedFile | null>(null);
  const [cvError, setCvError] = useState<string | null>(null);
  const [trap, setTrap] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const choose = async () => {
    try {
      const file = await pickPdf();
      if (file) {
        setCv(file);
        setCvError(null);
      }
    } catch (err) {
      setCvError(err instanceof Error ? err.message : 'This file could not be read.');
    }
  };

  const submit = async () => {
    const data = form.validate();
    if (!cv) setCvError('Add your CV as a PDF');
    if (busy || !data || !cv) return;
    setBusy(true);
    setError(null);
    try {
      await sendApplication({ ...data, jobId: job?.id ?? '', resume: cv, website: trap });
      form.setValues(empty);
      setCv(null);
      setSent(true);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (sent) return <Sent title="Application sent" message="Thank you. We will write to the email address you gave us if we want to talk further." again={() => setSent(false)} />;
  const v = form.values;
  return (
    <View role="form" aria-label="Application form" style={[styles.form, { backgroundColor: p.surface }]}>
      <Heading level={3}>{job ? `Apply for ${job.title}` : 'Send us your details'}</Heading>
      <TextField label="Name" value={v.name} onChangeText={(t) => form.setValue('name', t)} error={form.errors.name} autoComplete="name" maxLength={80} />
      <TextField label="Email" value={v.email} onChangeText={(t) => form.setValue('email', t)} error={form.errors.email} autoComplete="email" keyboardType="email-address" autoCapitalize="none" />
      <TextField label="Phone (optional)" value={v.phone} onChangeText={(t) => form.setValue('phone', t)} error={form.errors.phone} autoComplete="tel" keyboardType="phone-pad" />
      <TextField label="LinkedIn or portfolio link (optional)" value={v.link} onChangeText={(t) => form.setValue('link', t)} error={form.errors.link} placeholder="https://" autoCapitalize="none" keyboardType="url" />
      <View style={styles.gapSm}>
        <AppText variant="label">CV</AppText>
        <Button title={cv ? 'Choose another PDF' : 'Choose a PDF'} variant="secondary" onPress={() => void choose()} icon={<Ionicons name="document-attach-outline" size={20} color={p.text} />} style={wide && styles.start} />
        <AppText variant="caption" color={cvError ? p.danger : cv ? p.text : p.textMuted}>
          {cvError ?? cv?.name ?? 'PDF, up to 3 MB'}
        </AppText>
      </View>
      <TextField label="Message (optional)" value={v.message} onChangeText={(t) => form.setValue('message', t)} error={form.errors.message} multiline lines={5} maxLength={3000} hint="Tell us what you are good at and when you can start." />
      <FormTrap value={trap} onChange={setTrap} />
      {error ? <Banner tone="error" message={error} /> : null}
      <Button title="Send application" onPress={() => void submit()} loading={busy} style={wide && styles.start} />
      <Privacy />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { borderRadius: radius.lg, padding: spacing.xl, gap: spacing.lg },
  gap: { gap: spacing.lg },
  gapSm: { gap: spacing.sm },
  pair: { flexDirection: 'row', gap: spacing.lg },
  flex: { flex: 1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  start: { alignSelf: 'flex-start' },
  privacy: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: spacing.sm },
  trap: { position: 'absolute', left: -9999, width: 1, height: 1, overflow: 'hidden' },
});
