import { useTheme } from '@/context/PreferencesContext';
import { STATUS_LABEL } from '@/lib/orderRules';
import { statusColors } from '@/theme';
import type { OrderStatus } from '@/types';
import { Badge } from '../ui/Badge';

export function StatusBadge({ status }: { status: OrderStatus }) {
  const p = useTheme();
  const c = statusColors(status, p);
  return <Badge label={STATUS_LABEL[status]} bg={c.bg} fg={c.fg} />;
}
