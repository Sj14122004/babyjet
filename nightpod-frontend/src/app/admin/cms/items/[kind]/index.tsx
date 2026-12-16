import { router, useLocalSearchParams, type Href } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { errorMessage } from '@/api/client';
import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { CircleButton } from '@/components/ui/CircleButton';
import { Screen } from '@/components/ui/Screen';
import { EmptyState, ErrorState, LoadingView } from '@/components/ui/States';
import { Toggle } from '@/components/ui/Toggle';
import { useTheme } from '@/context/PreferencesContext';
import { useRemote } from '@/hooks/useRemote';
import { showAlert } from '@/lib/alert';
import * as cms from '@/services/cms.service';
import { spacing } from '@/theme';
import type { Entry } from '@/types/cms';

export default function Entries() {
  const p = useTheme();
  const { kind: param } = useLocalSearchParams<{ kind: string }>();
  const kind = String(param);
  const [busy, setBusy] = useState(false);
  const remote = useRemote(async (s) => ({ overview: await cms.overview(s), entries: await cms.listEntries(kind, s) }), [kind]);
  const def = remote.data?.overview.kinds[kind];
  if (remote.loading && !remote.data) return <LoadingView />;
  if (!remote.data || !def) return <ErrorState message={remote.error ?? 'List not found.'} onRetry={remote.reload} />;
  const { entries } = remote.data;
  // Articles are shown newest first, so their order cannot be changed by hand.
  const sortable = kind !== 'post' && entries.length > 1;
  const open = (id: string) => router.push(`/admin/cms/items/${kind}/${id}` as Href);

  const act = async (work: () => Promise<unknown>) => {
    if (busy) return;
    setBusy(true);
    try {
      await work();
      remote.refresh();
    } catch (err) {
      showAlert('That did not work', errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const row = (e: Entry, i: number) => (
    <Card key={e.id} style={styles.card}>
      <Pressable accessibilityRole="button" accessibilityLabel={`Edit ${String(e.data[def.title])}`} onPress={() => open(e.id)} style={styles.main}>
        <AppText variant="label">{String(e.data[def.title])}</AppText>
        <Badge label={e.published ? 'Live' : 'Draft'} bg={e.published ? p.successSoft : p.surfaceAlt} fg={e.published ? p.success : p.textMuted} />
      </Pressable>
      {sortable ? (
        <>
          <CircleButton icon="arrow-up" label="Move up" size={38} disabled={i === 0 || busy} onPress={() => void act(() => cms.moveEntry(kind, e.id, -1))} />
          <CircleButton icon="arrow-down" label="Move down" size={38} disabled={i === entries.length - 1 || busy} onPress={() => void act(() => cms.moveEntry(kind, e.id, 1))} />
        </>
      ) : null}
      <Toggle value={e.published} disabled={busy} onValueChange={(published) => void act(() => cms.updateEntry(kind, e.id, { published }))} accessibilityLabel={`Show ${String(e.data[def.title])} on the website`} />
      <CircleButton icon="create-outline" label="Edit" size={38} onPress={() => open(e.id)} />
    </Card>
  );

  return (
    <Screen scroll width="narrow" edges={['left', 'right', 'bottom']} refreshing={remote.refreshing} onRefresh={remote.refresh}>
      <AppText variant="title">{def.label}</AppText>
      <Button title={`Add ${def.one}`} onPress={() => open('new')} style={styles.start} />
      {entries.length ? <View style={styles.list}>{entries.map(row)}</View> : <EmptyState title="Nothing here yet" message={`Add your first ${def.one}. The website shows it when you publish it.`} />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  start: { alignSelf: 'flex-start' },
  list: { gap: spacing.md },
  card: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingVertical: spacing.md },
  main: { flex: 1, gap: 6 },
});
