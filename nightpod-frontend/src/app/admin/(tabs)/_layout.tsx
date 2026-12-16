import { FloatingTabs } from '@/components/nav/FloatingTabs';
import { ADMIN_LINKS, EDITOR_LINKS } from '@/components/nav/links';
import { useAuth } from '@/context/AuthContext';

export default function AdminTabs() {
  const { user } = useAuth();
  return <FloatingTabs links={user?.role === 'editor' ? EDITOR_LINKS : ADMIN_LINKS} />;
}
