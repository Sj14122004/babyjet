import { FloatingTabs } from '@/components/nav/FloatingTabs';
import { ADMIN_LINKS } from '@/components/nav/links';

export default function AdminTabs() {
  return <FloatingTabs links={ADMIN_LINKS} />;
}
