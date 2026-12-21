import { SproutIcon } from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '../components/ui/sidebar.tsx';
import styles from './AppSidebar.module.css';
import { navigation } from './navigation.ts';

export function AppSidebar() {
  const { pathname } = useLocation();
  const { setOpenMobile } = useSidebar();
  const closeMobile = () => {
    setOpenMobile(false);
  };

  return (
    <Sidebar>
      <SidebarHeader>
        <SidebarMenuButton size="lg" render={<Link to="/" />} onClick={closeMobile}>
          <span className={styles.logo}>
            <SproutIcon />
          </span>
          <span className={styles.name}>AgroSpend</span>
        </SidebarMenuButton>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <nav aria-label="Main">
            <SidebarMenu className={styles.menu}>
              {navigation.map(({ path, title, icon: Icon }) => (
                <SidebarMenuItem key={path}>
                  <SidebarMenuButton
                    render={<NavLink to={path} end />}
                    isActive={pathname === path || pathname.startsWith(`${path}/`)}
                    tooltip={title}
                    onClick={closeMobile}
                  >
                    <Icon />
                    <span>{title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </nav>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
