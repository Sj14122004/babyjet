import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { errorMessage } from '@/api/client';
import { mediaUrl } from '@/constants/photos';
import { useTheme } from '@/context/PreferencesContext';
import { useRemote } from '@/hooks/useRemote';
import { pickPicture } from '@/lib/upload';
import * as cms from '@/services/cms.service';
import { radius, spacing } from '@/theme';
import { AppText } from '../ui/AppText';
import { Button } from '../ui/Button';
import { Photo } from '../ui/Photo';

interface Props {
  label: string;
  value: string;
  onChange: (url: string) => void;
  hint?: string;
}

/** Uploads a picture, or reuses one that was uploaded before. */
export function ImageField({ label, value, onChange, hint }: Props) {
  const p = useTheme();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [browsing, setBrowsing] = useState(false);
  const pictures = useRemote(cms.listPictures, [], { enabled: browsing });

  const upload = async () => {
    setError(null);
    try {
      const file = await pickPicture();
      if (!file) return;
      setBusy(true);
      onChange((await cms.uploadPicture(file)).url);
      setBrowsing(false);
    } catch (err) {
      setError(err instanceof Error && err.name !== 'ApiError' ? err.message : errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.wrap}>
      <AppText variant="label">{label}</AppText>
      {value ? <Photo source={{ uri: mediaUrl(value) }} alt={`${label} preview`} contain style={[styles.preview, { backgroundColor: p.surfaceAlt }]} /> : null}
      <View style={styles.row}>
        <Button title={value ? 'Upload another' : 'Upload a picture'} variant="secondary" onPress={() => void upload()} loading={busy} style={styles.button} />
        <Button title={browsing ? 'Hide uploaded pictures' : 'Choose an uploaded one'} variant="ghost" onPress={() => setBrowsing((v) => !v)} style={styles.button} />
        {value ? <Button title="Remove" variant="ghost" onPress={() => onChange('')} style={styles.button} /> : null}
      </View>
      {browsing ? (
        pictures.loading ? (
          <AppText muted>Loading pictures…</AppText>
        ) : pictures.data?.length ? (
          <View style={styles.row}>
            {pictures.data.map((x) => (
              <Pressable
                key={x.id}
                accessibilityRole="button"
                accessibilityLabel={`Use ${x.name}`}
                onPress={() => {
                  onChange(x.url);
                  setBrowsing(false);
                }}
              >
                <Photo source={{ uri: mediaUrl(x.url) }} style={[styles.thumb, value === x.url && { borderWidth: 3, borderColor: p.primary }]} />
              </Pressable>
            ))}
          </View>
        ) : (
          <AppText muted>{pictures.error ?? 'Nothing has been uploaded yet.'}</AppText>
        )
      ) : null}
      {error ? (
        <AppText variant="caption" color={p.danger} accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : hint ? (
        <AppText variant="caption" muted>
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  preview: { width: '100%', height: 220, borderRadius: radius.md },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  button: { minHeight: 44, paddingHorizontal: 16 },
  thumb: { width: 92, height: 92, borderRadius: radius.sm },
});
