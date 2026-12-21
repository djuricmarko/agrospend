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
import { Button } from '../components/ui/button.tsx';
import { Separator } from '../components/ui/separator.tsx';
import { SidebarTrigger } from '../components/ui/sidebar.tsx';
import styles from './AppHeader.module.css';
import { navigation } from './navigation.ts';

export function AppHeader() {
  const { pathname } = useLocation();
  const title = navigation.find(({ path }) => path === pathname)?.title ?? 'Not found';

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
          <BreadcrumbItem>
            <BreadcrumbPage>{title}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <Button className={styles.action}>
        <PlusIcon data-icon="inline-start" />
        Add expense
      </Button>
    </header>
  );
}
