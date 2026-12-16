import { AppHeader, goBack } from '@/components/nav/AppHeader';
import { useTheme } from '@/context/PreferencesContext';

interface HeaderProps {
  options: { title?: string };
  route: { name: string };
}

/** Routes whose screen uses the narrow column. */
const NARROW = new Set(['index', 'addresses/index', 'addresses/edit', 'notifications', 'support', 'product/edit', 'cms/page/[key]', 'cms/items/[kind]/index', 'cms/items/[kind]/[id]', 'cms/inbox/[box]', 'cms/team']);

/** Shared header/background styling for every stack so light and dark themes stay consistent. */
export function useStackOptions() {
  const p = useTheme();
  return {
    header: ({ options, route }: HeaderProps) => <AppHeader title={options.title ?? ''} onBack={route.name === 'index' ? undefined : () => goBack(route.name.startsWith('cms/') ? '/admin/website' : undefined)} narrow={NARROW.has(route.name)} />,
    contentStyle: { backgroundColor: p.background },
  };
}
