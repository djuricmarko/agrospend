import { FileTextIcon, LayoutDashboardIcon, ReceiptTextIcon, type LucideIcon } from 'lucide-react';
import type { Messages } from '../i18n/en.ts';

/** The key of the page's title in the texts. */
type PageName = keyof Messages['pages'];

export const navigation: { path: string; name: PageName; icon: LucideIcon }[] = [
  { path: '/', name: 'dashboard', icon: LayoutDashboardIcon },
  { path: '/expenses', name: 'expenses', icon: ReceiptTextIcon },
  { path: '/contract', name: 'contract', icon: FileTextIcon },
];

/** Pages that are not in the sidebar. */
export const subpages: { path: string; name: PageName; parent: string }[] = [
  { path: '/expenses/new', name: 'newExpense', parent: '/expenses' },
  { path: '/contract/new', name: 'newContract', parent: '/contract' },
  { path: '/contract/edit', name: 'editContract', parent: '/contract' },
  { path: '/contract/deliveries/new', name: 'newDelivery', parent: '/contract' },
  { path: '/contract/deliveries/edit', name: 'editDelivery', parent: '/contract' },
];
