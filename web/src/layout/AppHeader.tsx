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
import { cn } from '../lib/utils.ts';
import styles from './AppHeader.module.css';
import { navigation, subpages } from './navigation.ts';

export function AppHeader() {
  const { pathname } = useLocation();
  const subpage = subpages.find(({ path }) => path === pathname);
  const parent = navigation.find(({ path }) => path === subpage?.parent);
  const title = (subpage ?? navigation.find(({ path }) => path === pathname))?.title ?? 'Not found';

  return (
    <header className={styles.header}>
      <SidebarTrigger />
      <Separator orientation="vertical" className={styles.separator} />
      <Breadcrumb>
        <BreadcrumbList>
          {pathname !== '/' && (
            <>
              <BreadcrumbItem className={styles.parent}>
                <BreadcrumbLink render={<Link to="/" />}>Dashboard</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className={styles.parent} />
            </>
          )}
          {parent && (
            <>
              <BreadcrumbItem className={styles.parent}>
                <BreadcrumbLink render={<Link to={parent.path} />}>{parent.title}</BreadcrumbLink>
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
        Add expense
      </Link>
    </header>
  );
}
