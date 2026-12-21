import { Input as InputPrimitive } from '@base-ui/react/input';
import type { ComponentProps } from 'react';
import { cn } from '../../lib/utils.ts';
import styles from './input.module.css';

function Input({ className, ...props }: ComponentProps<'input'>) {
  return <InputPrimitive data-slot="input" className={cn(styles.input, className)} {...props} />;
}

export { Input };
