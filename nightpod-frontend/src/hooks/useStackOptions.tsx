import { AppHeader, goBack } from '@/components/nav/AppHeader';
import { useTheme } from '@/context/PreferencesContext';

interface HeaderProps {
  options: { title?: string };
  route: { name: string };
}

/** Routes whose screen uses the narrow column. */
const NARROW = new Set(['index', 'addresses/index', 'addresses/edit', 'notifications', 'support', 'product/edit']);

/** Shared header/background styling for every stack so light and dark themes stay consistent. */
export function useStackOptions() {
  const p = useTheme();
  return {
    header: ({ options, route }: HeaderProps) => <AppHeader title={options.title ?? ''} onBack={route.name === 'index' ? undefined : goBack} narrow={NARROW.has(route.name)} />,
    contentStyle: { backgroundColor: p.background },
  };
}
