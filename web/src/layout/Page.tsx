import type { ReactNode } from 'react';
import { cn } from '../lib/utils.ts';
import styles from './Page.module.css';

/**
 * `centered` puts a narrow page, such as a form, in the middle of the screen. A `wide` one has room
 * for two columns.
 */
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
