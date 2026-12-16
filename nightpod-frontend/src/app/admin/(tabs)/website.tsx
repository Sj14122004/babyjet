import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { CardGrid } from '@/components/ui/CardList';
import { Screen } from '@/components/ui/Screen';
import { ErrorState, LoadingView } from '@/components/ui/States';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/PreferencesContext';
import { useLayout } from '@/hooks/useLayout';
import { useRemote } from '@/hooks/useRemote';
import { openPage } from '@/lib/openPage';
import * as cms from '@/services/cms.service';
import { radius, spacing } from '@/theme';

interface Row {
  href: string;
  icon: string;
  title: string;
  text: string;
  badge?: string;
}

export default function Website() {
  const { user } = useAuth();
  const data = useRemote(cms.overview, [], { pollMs: 60_000 });
  if (data.loading && !data.data) return <LoadingView label="Loading website…" />;
  if (!data.data) return <ErrorState message={data.error ?? 'The website content could not be loaded.'} onRetry={data.reload} />;
  const { pages, kinds, counts, inbox } = data.data;

  const people: Row[] = [
    { href: '/admin/cms/inbox/enquiries', icon: 'mail-unread-outline', title: 'Messages', text: 'Sent from the Contact us page', badge: inbox.enquiries ? `${inbox.enquiries} new` : undefined },
    { href: '/admin/cms/inbox/applications', icon: 'document-attach-outline', title: 'Job applications', text: 'With CVs, from the Careers page', badge: inbox.applications ? `${inbox.applications} new` : undefined },
    { href: '/admin/cms/team', icon: 'key-outline', title: 'Team access', text: 'Choose who can edit the website' },
  ];
  const lists: Row[] = Object.entries(kinds).map(([kind, k]) => {
    const c = counts[kind] ?? { total: 0, live: 0 };
    const drafts = c.total - c.live;
    return { href: `/admin/cms/items/${kind}`, icon: k.icon, title: k.label, text: c.total ? `${c.live} live${drafts ? `, ${drafts} ${drafts === 1 ? 'draft' : 'drafts'}` : ''}` : 'Nothing added yet' };
  });
  const isAdmin = user?.role === 'admin';
  if (isAdmin) lists.unshift({ href: '/admin/inventory', icon: 'cube-outline', title: 'Products and prices', text: 'Managed in Inventory' });
  lists.push({ href: '/admin/cms/media', icon: 'images-outline', title: 'Pictures', text: 'Everything that has been uploaded' });

  return (
    <Screen scroll edges={['left', 'right']} refreshing={data.refreshing} onRefresh={data.refresh}>
      <View style={styles.top}>
        <AppText muted style={styles.flex}>
          Changes you save here appear on the website within a minute.
        </AppText>
        {Platform.OS === 'web' ? <Button title="Open the website" variant="secondary" onPress={() => openPage('/')} /> : null}
      </View>
      {isAdmin ? <Group title="Messages and people" rows={people} /> : null}
      <Group title="Pages" rows={Object.entries(pages).map(([key, x]) => ({ href: `/admin/cms/page/${key}`, icon: x.icon, title: x.label, text: x.description }))} />
      <Group title="Lists" rows={lists} />
    </Screen>
  );
}

function Group({ title, rows }: { title: string; rows: Row[] }) {
  const p = useTheme();
  const { wide } = useLayout();
  return (
    <View style={styles.group}>
      <AppText variant="heading" accessibilityRole="header">
        {title}
      </AppText>
      <CardGrid columns={wide ? 3 : 1}>
        {rows.map((r) => (
          <Pressable key={r.href} accessibilityRole="button" onPress={() => router.push(r.href as Href)} style={({ pressed }) => [styles.row, { backgroundColor: p.surface, opacity: pressed ? 0.8 : 1 }]}>
            <Ionicons name={r.icon as 'cube-outline'} size={24} color={p.primary} />
            <View style={styles.flex}>
              <AppText variant="label">{r.title}</AppText>
              <AppText variant="small" muted>
                {r.text}
              </AppText>
            </View>
            {r.badge ? <Badge label={r.badge} bg={p.warningSoft} fg={p.warning} /> : null}
          </Pressable>
        ))}
      </CardGrid>
    </View>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.md },
  group: { gap: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderRadius: radius.md, padding: spacing.lg, flexGrow: 1 },
  flex: { flex: 1, minWidth: 180 },
});
