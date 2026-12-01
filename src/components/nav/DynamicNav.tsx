import { useRef, type HTMLAttributes } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { GuidedHelp } from '@/components/GuidedHelp';
import { SiteHeader } from '@/components/nav/SiteHeader';
import { useAuth } from '@/providers/AuthProvider';
import { useMenus } from '@/hooks/useMenus';
import { cn } from '@/lib/utils';

export function DynamicNav({ className }: HTMLAttributes<HTMLElement>) {
  const { isLoggedIn } = useAuth();
  const { primaryMenuItems } = useMenus();
  const mobile = useRef<HTMLDetailsElement>(null);
  const accountPath = isLoggedIn ? '/profile' : '/login';
  const accountLabel = isLoggedIn ? 'Mon compte' : 'Connexion';
  const mobileItems = [...primaryMenuItems, { title: 'Demander un devis', path: '/devis' }, { title: accountLabel, path: accountPath }];

  return (
    <SiteHeader className={cn('bg-background', className)}>
      <div className="mx-auto flex min-h-16 max-w-7xl items-center gap-3 px-4 sm:gap-5 sm:px-6">
        <Link to="/" aria-label="TopCenter, accueil" className="inline-flex min-h-11 shrink-0 items-center">
          <img src="/lovable-uploads/logo-topcenter.png" alt="TopCenter" className="h-12 w-auto" />
        </Link>
        <nav aria-label="Navigation principale" className="hidden items-center justify-start gap-1 xl:flex">
          {primaryMenuItems.map(item => (
            <NavLink key={item.path} end={item.path === '/'} to={item.path}
              className={({ isActive }) => cn('inline-flex min-h-11 items-center rounded px-3 text-sm font-medium hover:underline', isActive && 'text-primary')}>
              {item.title}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <GuidedHelp />
          <Link to={accountPath} className="hidden min-h-11 items-center rounded px-2 text-sm font-medium hover:underline xl:inline-flex">
            {accountLabel}
          </Link>
          <Link to="/devis" className="hidden min-h-11 items-center rounded-md bg-primary px-3 text-sm font-semibold text-primary-foreground xl:inline-flex">
            Demander un devis
          </Link>
          <details ref={mobile} className="xl:hidden" onKeyDown={event => {
            if (event.key === 'Escape' && mobile.current?.open) {
              mobile.current.open = false;
              mobile.current.querySelector('summary')?.focus();
            }
          }}>
            <summary aria-label="Menu de navigation" className="flex min-h-11 cursor-pointer list-none items-center gap-1 rounded-md border px-3 text-sm">
              <Menu size={18} aria-hidden="true" /> Menu
            </summary>
            <nav aria-label="Navigation mobile" className="absolute inset-x-0 top-full grid gap-1 overflow-y-auto border-b bg-background p-4 shadow-md max-h-[calc(100dvh-4rem)]">
              {mobileItems.map(item => (
                <NavLink key={item.path} to={item.path} end={item.path === '/'} className="flex min-h-11 items-center rounded px-3 py-2 hover:bg-muted"
                  onClick={() => { if (mobile.current) mobile.current.open = false; }}>
                  {item.title}
                </NavLink>
              ))}
            </nav>
          </details>
        </div>
      </div>
    </SiteHeader>
  );
}
