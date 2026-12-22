import { PlusIcon } from 'lucide-react';
import { Link, useLocation } from 'react-router';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '../components/ui/breadcrumb.tsx';
import { buttonVariants } from '../components/ui/button.tsx';
import { Separator } from '../components/ui/separator.tsx';
import { SidebarTrigger } from '../components/ui/sidebar.tsx';
import { useI18n } from '../i18n/i18n.ts';
import { cn } from '../lib/utils.ts';
import styles from './AppHeader.module.css';
import { navigation, subpages } from './navigation.ts';

export function AppHeader() {
  const { t } = useI18n();
  const { pathname } = useLocation();
  const subpage = subpages.find(({ path }) => path === pathname);
  const parent = navigation.find(({ path }) => path === subpage?.parent);
  const page = subpage ?? navigation.find(({ path }) => path === pathname);
  const title = t.pages[page?.name ?? 'notFound'];

  return (
    <header className={styles.header}>
      <SidebarTrigger />
      <Separator orientation="vertical" className={styles.separator} />
      <Breadcrumb aria-label={t.layout.breadcrumb}>
        <BreadcrumbList>
          {pathname !== '/' && (
            <>
              <BreadcrumbItem className={styles.parent}>
                <BreadcrumbLink render={<Link to="/" />}>{t.pages.dashboard}</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className={styles.parent} />
            </>
          )}
          {parent && (
            <>
              <BreadcrumbItem className={styles.parent}>
                <BreadcrumbLink render={<Link to={parent.path} />}>
                  {t.pages[parent.name]}
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className={styles.parent} />
            </>
          )}
          <BreadcrumbItem>
            <BreadcrumbPage>{title}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <Link to="/expenses/new" className={cn(buttonVariants(), styles.action)}>
        <PlusIcon data-icon="inline-start" />
        {t.pages.newExpense}
      </Link>
    </header>
  );
}
