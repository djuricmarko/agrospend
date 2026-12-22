import { FileTextIcon, LayoutDashboardIcon, ReceiptTextIcon } from 'lucide-react';

export const navigation = [
  { path: '/', title: 'Dashboard', icon: LayoutDashboardIcon },
  { path: '/expenses', title: 'Expenses', icon: ReceiptTextIcon },
  { path: '/contract', title: 'Contract', icon: FileTextIcon },
];

/** Pages that are not in the sidebar. */
export const subpages = [
  { path: '/expenses/new', title: 'Add expense', parent: '/expenses' },
  { path: '/contract/new', title: 'New contract', parent: '/contract' },
  { path: '/contract/edit', title: 'Edit contract', parent: '/contract' },
  { path: '/contract/deliveries/new', title: 'Add delivery', parent: '/contract' },
  { path: '/contract/deliveries/edit', title: 'Edit delivery', parent: '/contract' },
];
