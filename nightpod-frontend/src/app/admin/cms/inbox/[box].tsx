import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Linking, Platform, StyleSheet, View } from 'react-native';
import { errorMessage } from '@/api/client';
import { TextLink } from '@/components/site/SiteLink';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Screen } from '@/components/ui/Screen';
import { EmptyState, ErrorState, LoadingView } from '@/components/ui/States';
import { API_URL } from '@/config';
import { useRemote } from '@/hooks/useRemote';
import { showAlert } from '@/lib/alert';
import { formatDateTime } from '@/lib/format';
import * as cms from '@/services/cms.service';
import { spacing } from '@/theme';
import { INBOX_STATUSES, type Inbox, type InboxMessage, type InboxStatus } from '@/types/cms';

const LABEL: Record<InboxStatus, string> = { new: 'New', 'in progress': 'In progress', done: 'Done' };

export default function InboxScreen() {
  const params = useLocalSearchParams<{ box: string }>();
  const box: Inbox = params.box === 'applications' ? 'applications' : 'enquiries';
  const [filter, setFilter] = useState<InboxStatus | 'all'>('all');
  const [busy, setBusy] = useState(false);
  const remote = useRemote((s) => cms.listInbox(box, s), [box], { pollMs: 60_000 });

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
  const openCv = (m: InboxMessage) =>
    void act(async () => {
      const url = `${API_URL}${(await cms.resumeLink(m.id)).path}`;
      // The server sends the CV as a download, so the browser stays on this page.
      if (Platform.OS === 'web') window.location.assign(url);
      else await Linking.openURL(url);
    });
  const remove = (m: InboxMessage) =>
    showAlert('Delete this message?', `From ${m.name}. ${box === 'applications' ? 'The CV is deleted too. ' : ''}This cannot be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => void act(() => cms.deleteInbox(box, m.id)) },
    ]);

  if (remote.loading && !remote.data) return <LoadingView />;
  if (!remote.data) return <ErrorState message={remote.error ?? 'The messages could not be loaded.'} onRetry={remote.reload} />;
  const all = remote.data;
  const shown = all.filter((m) => filter === 'all' || m.status === filter);

  return (
    <Screen scroll width="narrow" edges={['left', 'right', 'bottom']} refreshing={remote.refreshing} onRefresh={remote.refresh}>
      <AppText variant="title">{box === 'applications' ? 'Job applications' : 'Messages'}</AppText>
      <View style={styles.row}>
        <Chip label="All" count={all.length} selected={filter === 'all'} onPress={() => setFilter('all')} />
        {INBOX_STATUSES.map((s) => (
          <Chip key={s} label={LABEL[s]} count={all.filter((m) => m.status === s).length} selected={filter === s} onPress={() => setFilter(s)} />
        ))}
      </View>
      {shown.length ? (
        shown.map((m) => (
          <Card key={m.id} style={styles.card}>
            <View>
              <AppText variant="heading">{m.subject}</AppText>
              <AppText variant="small" muted>
                {m.name}, {formatDateTime(m.createdAt)}
              </AppText>
            </View>
            {m.message ? <AppText selectable>{m.message}</AppText> : null}
            <View>
              <TextLink href={`mailto:${m.email}?subject=${encodeURIComponent(`BabyJet: ${m.subject}`)}`}>{m.email}</TextLink>
              {m.phone ? <TextLink href={`tel:${m.phone.replace(/[^\d+]/g, '')}`}>{m.phone}</TextLink> : null}
              {m.link ? <TextLink href={m.link}>{m.link}</TextLink> : null}
            </View>
            <View style={styles.row}>
              {INBOX_STATUSES.map((s) => (
                <Chip key={s} label={LABEL[s]} selected={m.status === s} onPress={() => void act(() => cms.setInboxStatus(box, m.id, s))} />
              ))}
            </View>
            <View style={styles.row}>
              {m.resumeName ? <Button title="Download CV" variant="secondary" onPress={() => openCv(m)} disabled={busy} /> : null}
              <Button title="Delete" variant="ghost" onPress={() => remove(m)} disabled={busy} />
            </View>
          </Card>
        ))
      ) : (
        <EmptyState icon="mail-outline" title="Nothing here" message={box === 'applications' ? 'Applications from the Careers page appear here.' : 'Messages from the Contact us page appear here.'} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  card: { gap: spacing.md },
});
