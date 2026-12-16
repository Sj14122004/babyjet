import { Redirect, Stack, usePathname } from 'expo-router';
import { ADMIN_LINKS, EDITOR_LINKS, isEditorPath } from '@/components/nav/links';
import { TopNav } from '@/components/nav/TopNav';
import { useAuth } from '@/context/AuthContext';
import { useStackOptions } from '@/hooks/useStackOptions';
import { homeFor, isKnownRole, signedOutHref } from '@/lib/roles';
import { OrderAlerts } from '@/notifications/OrderAlerts';

export default function AdminLayout() {
  const { state } = useAuth();
  const options = useStackOptions();
  const path = usePathname();
  if (state.status !== 'signedIn') return <Redirect href={signedOutHref(state)} />;
  if (state.user.role !== 'admin' && state.user.role !== 'editor') {
    return <Redirect href={isKnownRole(state.user.role) ? homeFor(state.user.role) : '/auth/welcome'} />;
  }
  const isEditor = state.user.role === 'editor';
  if (isEditor && !isEditorPath(path)) return <Redirect href="/admin/website" />;
  return (
    <>
      {isEditor ? null : <OrderAlerts />}
      <TopNav links={isEditor ? EDITOR_LINKS : ADMIN_LINKS} />
      <Stack screenOptions={options}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="order/[id]" options={{ title: 'Request details' }} />
        <Stack.Screen name="product/edit" options={{ title: 'Product' }} />
        <Stack.Screen name="cms/page/[key]" options={{ title: 'Edit page' }} />
        <Stack.Screen name="cms/items/[kind]/index" options={{ title: 'Website' }} />
        <Stack.Screen name="cms/items/[kind]/[id]" options={{ title: 'Website' }} />
        <Stack.Screen name="cms/media" options={{ title: 'Pictures' }} />
        <Stack.Screen name="cms/inbox/[box]" options={{ title: 'Website' }} />
        <Stack.Screen name="cms/team" options={{ title: 'Website' }} />
      </Stack>
    </>
  );
}
