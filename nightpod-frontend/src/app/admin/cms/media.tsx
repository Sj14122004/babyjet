import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { errorMessage } from '@/api/client';
import { AppText } from '@/components/ui/AppText';
import { Banner } from '@/components/ui/Banner';
import { Button } from '@/components/ui/Button';
import { CardGrid } from '@/components/ui/CardList';
import { CircleButton } from '@/components/ui/CircleButton';
import { Photo } from '@/components/ui/Photo';
import { Screen } from '@/components/ui/Screen';
import { EmptyState, ErrorState, LoadingView } from '@/components/ui/States';
import { mediaUrl } from '@/constants/photos';
import { useTheme } from '@/context/PreferencesContext';
import { useLayout } from '@/hooks/useLayout';
import { useRemote } from '@/hooks/useRemote';
import { showAlert } from '@/lib/alert';
import { pickPicture } from '@/lib/upload';
import * as cms from '@/services/cms.service';
import { radius, spacing } from '@/theme';
import type { Picture } from '@/types/cms';

export default function Pictures() {
  const p = useTheme();
  const { columns } = useLayout();
  const remote = useRemote(cms.listPictures, []);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (work: () => Promise<unknown>) => {
    setBusy(true);
    setError(null);
    try {
      await work();
      remote.refresh();
    } catch (err) {
      setError(err instanceof Error && err.name !== 'ApiError' ? err.message : errorMessage(err));
    } finally {
      setBusy(false);
    }
  };
  const upload = () =>
    void run(async () => {
      const file = await pickPicture();
      if (file) await cms.uploadPicture(file);
    });
  const remove = (x: Picture) =>
    showAlert('Delete this picture?', x.name, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => void run(() => cms.deletePicture(x.id)) },
    ]);

  if (remote.loading && !remote.data) return <LoadingView label="Loading pictures…" />;
  if (!remote.data) return <ErrorState message={remote.error ?? 'The pictures could not be loaded.'} onRetry={remote.reload} />;
  return (
    <Screen scroll edges={['left', 'right', 'bottom']} refreshing={remote.refreshing} onRefresh={remote.refresh}>
      <AppText muted>Large pictures are made smaller before they are uploaded. Only upload pictures you are allowed to use.</AppText>
      <Button title="Upload a picture" onPress={upload} loading={busy} style={styles.start} />
      {error ? <Banner tone="error" message={error} /> : null}
      {remote.data.length ? (
        <CardGrid columns={columns}>
          {remote.data.map((x) => (
            <View key={x.id} style={[styles.card, { backgroundColor: p.surface }]}>
              <Photo source={{ uri: mediaUrl(x.url) }} alt={x.name} style={styles.photo} />
              <View style={styles.row}>
                <View style={styles.flex}>
                  <AppText variant="small" numberOfLines={1}>
                    {x.name}
                  </AppText>
                  <AppText variant="caption" muted>
                    {Math.max(1, Math.round(x.size / 1024))} KB
                  </AppText>
                </View>
                <CircleButton icon="trash-outline" label={`Delete ${x.name}`} size={38} disabled={busy} onPress={() => remove(x)} />
              </View>
            </View>
          ))}
        </CardGrid>
      ) : (
        <EmptyState icon="images-outline" title="No pictures yet" message="Pictures you upload here can be used on any page." />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  start: { alignSelf: 'flex-start' },
  card: { borderRadius: radius.lg, padding: spacing.sm, gap: spacing.sm },
  photo: { width: '100%', aspectRatio: 1.3, borderRadius: radius.md },
  row: { flexDirection: 'row', alignItems: 'center', paddingLeft: spacing.xs },
  flex: { flex: 1 },
});
