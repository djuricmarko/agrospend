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
import { useI18n } from '../i18n/i18n.ts';
import { LanguageSelect } from '../i18n/LanguageSelect.tsx';
import styles from './AppSidebar.module.css';
import { navigation } from './navigation.ts';

export function AppSidebar() {
  const { t } = useI18n();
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
          <nav aria-label={t.layout.main}>
            <SidebarMenu className={styles.menu}>
              {navigation.map(({ path, name, icon: Icon }) => (
                <SidebarMenuItem key={path}>
                  <SidebarMenuButton
                    render={<NavLink to={path} end />}
                    isActive={pathname === path || pathname.startsWith(`${path}/`)}
                    tooltip={t.pages[name]}
                    onClick={closeMobile}
                  >
                    <Icon />
                    <span>{t.pages[name]}</span>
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
        <LanguageSelect />
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              type="button"
              tooltip={t.layout.logOut}
              disabled={isPending}
              onClick={() => {
                logOut();
              }}
            >
              <LogOutIcon />
              <span>{t.layout.logOut}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
