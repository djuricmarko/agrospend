import { LogOutIcon, SproutIcon, UserIcon } from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '../components/ui/sidebar.tsx';
import { useLogout, useUser } from '../features/auth/useAuth.ts';
import styles from './AppSidebar.module.css';
import { navigation } from './navigation.ts';

export function AppSidebar() {
  const { pathname } = useLocation();
  const { setOpenMobile } = useSidebar();
  const { data: user } = useUser();
  const { mutate: logOut, isPending } = useLogout();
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
      <SidebarFooter>
        <p className={styles.user} title={user?.username}>
          <UserIcon aria-hidden="true" />
          <span>{user?.username}</span>
        </p>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              type="button"
              tooltip="Log out"
              disabled={isPending}
              onClick={() => {
                logOut();
              }}
            >
              <LogOutIcon />
              <span>Log out</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
