import { Separator as SeparatorPrimitive } from '@base-ui/react/separator';
import { cn } from '../../lib/utils.ts';
import styles from './separator.module.css';

type SeparatorProps = Omit<SeparatorPrimitive.Props, 'className'> & {
  className?: string | undefined;
};

function Separator({ className, ...props }: SeparatorProps) {
  return (
    <SeparatorPrimitive
      data-slot="separator"
      className={cn(styles.separator, className)}
      {...props}
    />
  );
}

export { Separator };
