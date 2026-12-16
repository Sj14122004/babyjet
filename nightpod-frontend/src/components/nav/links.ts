import type { Ionicons } from '@expo/vector-icons';

type Icon = keyof typeof Ionicons.glyphMap;

export interface NavLink {
  /** The tab's route name. */
  name: string;
  title: string;
  href: string;
  on: Icon;
  off: Icon;
  /** Other paths that belong to this section. */
  also?: string[];
}

export const PARENT_LINKS: NavLink[] = [
  { name: 'index', title: 'Home', href: '/parent', on: 'home', off: 'home-outline' },
  { name: 'products', title: 'Supplies', href: '/parent/products', on: 'grid', off: 'grid-outline', also: ['/parent/product/'] },
  { name: 'cart', title: 'Cart', href: '/parent/cart', on: 'bag-handle', off: 'bag-handle-outline', also: ['/parent/checkout'] },
  { name: 'orders', title: 'Requests', href: '/parent/orders', on: 'receipt', off: 'receipt-outline', also: ['/parent/order/'] },
  { name: 'account', title: 'Account', href: '/parent/account', on: 'person', off: 'person-outline', also: ['/parent/addresses', '/parent/support', '/parent/notifications'] },
];

export const ADMIN_LINKS: NavLink[] = [
  { name: 'index', title: 'Dashboard', href: '/admin', on: 'speedometer', off: 'speedometer-outline' },
  { name: 'orders', title: 'Requests', href: '/admin/orders', on: 'receipt', off: 'receipt-outline', also: ['/admin/order/'] },
  { name: 'inventory', title: 'Inventory', href: '/admin/inventory', on: 'cube', off: 'cube-outline', also: ['/admin/product/'] },
  { name: 'website', title: 'Website', href: '/admin/website', on: 'globe', off: 'globe-outline', also: ['/admin/cms/'] },
  { name: 'reports', title: 'Reports', href: '/admin/reports', on: 'stats-chart', off: 'stats-chart-outline' },
  { name: 'account', title: 'Account', href: '/admin/account', on: 'person', off: 'person-outline' },
];

/** Website editors see only these. The backend refuses everything else. */
export const EDITOR_LINKS = ADMIN_LINKS.filter((l) => l.name === 'website' || l.name === 'account');
/** Parts of the admin area that editors may not open. */
export const isEditorPath = (path: string): boolean => /^\/admin\/(website|account|cms\/(page|items|media))(\/|$)/.test(path);

export const isActiveLink = (link: NavLink, path: string): boolean => path === link.href || !!link.also?.some((x) => path.startsWith(x));
