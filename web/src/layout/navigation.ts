import { LayoutDashboardIcon, ReceiptTextIcon } from 'lucide-react';

export const navigation = [
  { path: '/', title: 'Dashboard', icon: LayoutDashboardIcon },
  { path: '/expenses', title: 'Expenses', icon: ReceiptTextIcon },
];

/** Pages that are not in the sidebar. */
export const subpages = [{ path: '/expenses/new', title: 'Add expense', parent: '/expenses' }];
