import type { ReactNode } from 'react';
import { cn } from '../lib/utils.ts';
import styles from './Page.module.css';

export function Page({
  title,
  centered = false,
  children,
}: {
  title: string;
  centered?: boolean | 'wide';
  children: ReactNode;
}) {
  return (
    <div
      className={cn(styles.page, centered && styles.centered, centered === 'wide' && styles.wide)}
    >
      <h1 className={styles.title}>{title}</h1>
      {children}
    </div>
  );
}
