import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { errorMessage } from '@/api/client';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Screen } from '@/components/ui/Screen';
import { SearchBar } from '@/components/ui/SearchBar';
import { ErrorState, LoadingView } from '@/components/ui/States';
import { useAuth } from '@/context/AuthContext';
import { useRemote } from '@/hooks/useRemote';
import { showAlert } from '@/lib/alert';
import * as cms from '@/services/cms.service';
import { spacing } from '@/theme';
import type { Role, User } from '@/types';

const ROLES: { value: Role; label: string; can: string }[] = [
  { value: 'parent', label: 'Customer', can: 'can only shop' },
  { value: 'editor', label: 'Website editor', can: 'can change the website’s text, pictures and lists, but cannot see orders, messages or job applications' },
  { value: 'admin', label: 'Shop admin', can: 'can do everything, including orders, prices and team access' },
];

export default function Team() {
  const { user: me } = useAuth();
  const [search, setSearch] = useState('');
  const [busy, setBusy] = useState(false);
  const remote = useRemote(cms.listUsers, []);
  if (remote.loading && !remote.data) return <LoadingView />;
  if (!remote.data) return <ErrorState message={remote.error ?? 'The accounts could not be loaded.'} onRetry={remote.reload} />;

  const change = (u: User, role: (typeof ROLES)[number]) =>
    showAlert(`Make ${u.name} a ${role.label.toLowerCase()}?`, `This account ${role.can}.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Change',
        onPress: () => {
          setBusy(true);
          cms
            .setUserRole(u.id, role.value)
            .then(remote.refresh)
            .catch((err: unknown) => showAlert('Could not change the role', errorMessage(err)))
            .finally(() => setBusy(false));
        },
      },
    ]);

  const q = search.trim().toLowerCase();
  const staffFirst = (u: User) => (u.role === 'parent' ? 1 : 0);
  // Staff are always listed. Customers appear when you search for them.
  const shown = remote.data.filter((u) => (q ? `${u.name} ${u.email}`.toLowerCase().includes(q) : u.role !== 'parent')).sort((a, b) => staffFirst(a) - staffFirst(b));

  return (
    <Screen scroll width="narrow" edges={['left', 'right', 'bottom']} refreshing={remote.refreshing} onRefresh={remote.refresh}>
      <AppText variant="title">Team access</AppText>
      <AppText muted>To add someone, ask them to create a BabyJet account. Then search for their name or email here and choose a role.</AppText>
      <SearchBar label="Search accounts" placeholder="Name or email" value={search} onChangeText={setSearch} autoCapitalize="none" />
      {shown.map((u) => (
        <Card key={u.id} style={styles.card}>
          <View>
            <AppText variant="label">{u.name}</AppText>
            <AppText variant="small" muted>
              {u.email}
            </AppText>
          </View>
          {u.id === me?.id ? (
            <AppText variant="small" muted>
              This is you. Another admin has to change your role.
            </AppText>
          ) : (
            <View style={styles.row}>
              {ROLES.map((r) => (
                <Chip key={r.value} label={r.label} selected={u.role === r.value} onPress={() => (busy || u.role === r.value ? undefined : change(u, r))} />
              ))}
            </View>
          )}
        </Card>
      ))}
      {shown.length ? null : <AppText muted>No account matches.</AppText>}
    </Screen>
  );
}

const styles = StyleSheet.create({ card: { gap: spacing.md }, row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm } });
