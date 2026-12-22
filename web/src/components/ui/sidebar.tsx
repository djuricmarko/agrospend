import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import { cva, type VariantProps } from 'class-variance-authority';
import { PanelLeftIcon } from 'lucide-react';
import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ComponentProps,
} from 'react';
import { useIsMobile } from '../../hooks/use-mobile.ts';
import { useI18n } from '../../i18n/i18n.ts';
import { cn } from '../../lib/utils.ts';
import { Button } from './button.tsx';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from './sheet.tsx';
import styles from './sidebar.module.css';
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip.tsx';

const COOKIE_NAME = 'sidebar_state';
const COOKIE_MAX_AGE = 60 * 60 * 24 * 7;
const KEYBOARD_SHORTCUT = 'b';

interface SidebarContextValue {
  /** Whether the desktop sidebar is expanded; it collapses to icons. */
  open: boolean;
  openMobile: boolean;
  setOpenMobile: (open: boolean) => void;
  isMobile: boolean;
  toggleSidebar: () => void;
}

const SidebarContext = createContext<SidebarContextValue | null>(null);

function useSidebar() {
  const context = use(SidebarContext);

  if (!context) {
    throw new Error('useSidebar must be used within a SidebarProvider');
  }

  return context;
}

function readOpenCookie() {
  return !document.cookie.split('; ').includes(`${COOKIE_NAME}=false`);
}

function SidebarProvider({ className, children, ...props }: ComponentProps<'div'>) {
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(readOpenCookie);
  const [openMobile, setOpenMobile] = useState(false);

  const toggleSidebar = useCallback(() => {
    if (isMobile) {
      setOpenMobile(!openMobile);
      return;
    }

    setOpen(!open);
    document.cookie = `${COOKIE_NAME}=${String(!open)}; path=/; max-age=${String(COOKIE_MAX_AGE)}; samesite=lax`;
  }, [isMobile, open, openMobile]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === KEYBOARD_SHORTCUT && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        toggleSidebar();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [toggleSidebar]);

  const context = useMemo(
    () => ({ open, openMobile, setOpenMobile, isMobile, toggleSidebar }),
    [open, openMobile, isMobile, toggleSidebar],
  );

  return (
    <SidebarContext value={context}>
      <div data-slot="sidebar-wrapper" className={cn(styles.wrapper, className)} {...props}>
        {children}
      </div>
    </SidebarContext>
  );
}

function Sidebar({ children }: Pick<ComponentProps<'div'>, 'children'>) {
  const { t } = useI18n();
  const { isMobile, open, openMobile, setOpenMobile } = useSidebar();

  if (isMobile) {
    return (
      <Sheet open={openMobile} onOpenChange={setOpenMobile}>
        <SheetContent
          side="left"
          showCloseButton={false}
          data-slot="sidebar"
          data-mobile="true"
          className={styles.mobile}
        >
          <SheetHeader className={styles.srOnly}>
            <SheetTitle>{t.layout.sidebar}</SheetTitle>
            <SheetDescription>{t.layout.sidebarDescription}</SheetDescription>
          </SheetHeader>
          <div className={styles.inner}>{children}</div>
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <div
      data-slot="sidebar"
      data-state={open ? 'expanded' : 'collapsed'}
      className={styles.sidebar}
    >
      {/* Reserves the space that the fixed container covers. */}
      <div data-slot="sidebar-gap" className={styles.gap} />
      <div data-slot="sidebar-container" className={styles.container}>
        <div data-slot="sidebar-inner" className={styles.inner}>
          {children}
        </div>
      </div>
    </div>
  );
}

function SidebarTrigger(
  props: Omit<ComponentProps<typeof Button>, 'children' | 'onClick' | 'size' | 'variant'>,
) {
  const { t } = useI18n();
  const { isMobile, open, openMobile, toggleSidebar } = useSidebar();

  return (
    <Button
      data-slot="sidebar-trigger"
      variant="ghost"
      size="icon-sm"
      aria-label={t.layout.toggleSidebar}
      // Not aria-expanded: Button would then show its pressed background while the sidebar is open.
      aria-pressed={isMobile ? openMobile : open}
      onClick={toggleSidebar}
      {...props}
    >
      <PanelLeftIcon />
    </Button>
  );
}

function SidebarInset({ className, ...props }: ComponentProps<'main'>) {
  return <main data-slot="sidebar-inset" className={cn(styles.inset, className)} {...props} />;
}

function SidebarHeader({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="sidebar-header" className={cn(styles.header, className)} {...props} />;
}

function SidebarContent({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="sidebar-content" className={cn(styles.content, className)} {...props} />;
}

function SidebarFooter({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="sidebar-footer" className={cn(styles.footer, className)} {...props} />;
}

function SidebarGroup({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="sidebar-group" className={cn(styles.group, className)} {...props} />;
}

function SidebarMenu({ className, ...props }: ComponentProps<'ul'>) {
  return <ul data-slot="sidebar-menu" className={cn(styles.menu, className)} {...props} />;
}

function SidebarMenuItem({ className, ...props }: ComponentProps<'li'>) {
  return <li data-slot="sidebar-menu-item" className={cn(styles.menuItem, className)} {...props} />;
}

const sidebarMenuButtonVariants = cva(styles.menuButton, {
  variants: {
    size: {
      default: styles.menuButtonDefault,
      lg: styles.menuButtonLg,
    },
  },
  defaultVariants: {
    size: 'default',
  },
});

function SidebarMenuButton({
  render,
  isActive = false,
  size = 'default',
  tooltip,
  className,
  ...props
}: useRender.ComponentProps<'button'> & {
  isActive?: boolean;
  /** Shown next to the icon while the sidebar is collapsed. */
  tooltip?: string;
} & VariantProps<typeof sidebarMenuButtonVariants>) {
  const { isMobile, open } = useSidebar();
  const button = useRender({
    defaultTagName: 'button',
    props: mergeProps<'button'>(
      { className: cn(sidebarMenuButtonVariants({ size }), className) },
      props,
    ),
    render: tooltip ? <TooltipTrigger render={render} /> : render,
    state: { slot: 'sidebar-menu-button', active: isActive },
  });

  if (!tooltip) {
    return button;
  }

  return (
    <Tooltip>
      {button}
      <TooltipContent side="right" hidden={open || isMobile}>
        {tooltip}
      </TooltipContent>
    </Tooltip>
  );
}

export {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
};
