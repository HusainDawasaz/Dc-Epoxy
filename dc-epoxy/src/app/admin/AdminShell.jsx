'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { supabase } from '../../lib/supabase.js';
import {
  LayoutDashboard,
  Settings,
  Image as ImageIcon,
  Star,
  List,
  Mail,
  LogOut,
  Paintbrush,
  Database,
  Menu,
  X,
  SplitSquareHorizontal,
} from 'lucide-react';

const navItems = [
  { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/admin/enquiries', icon: Mail, label: 'Enquiries' },
  { to: '/admin/settings', icon: Settings, label: 'Settings' },
  { to: '/admin/services', icon: Database, label: 'Services' },
  { to: '/admin/projects', icon: ImageIcon, label: 'Projects' },
  { to: '/admin/before-after', icon: SplitSquareHorizontal, label: 'Before / After' },
  { to: '/admin/testimonials', icon: Star, label: 'Testimonials' },
  { to: '/admin/process-steps', icon: List, label: 'Process Steps' },
  { to: '/admin/appearance', icon: Paintbrush, label: 'Appearance' },
];

export default function AdminShell({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [authState, setAuthState] = useState(pathname === '/admin' ? 'login' : 'checking');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  useEffect(() => {
    let mounted = true;

    const verifyUser = async () => {
      if (pathname === '/admin') {
        if (mounted) setAuthState('login');
        return;
      }
      // Use server-verified getUser() instead of unverified local getSession()
      const { data, error } = await supabase.auth.getUser();
      if (!mounted) return;
      if (error || !data?.user) {
        setAuthState('redirecting');
        router.replace('/admin');
      } else {
        setAuthState('authed');
      }
    };

    verifyUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      if (!session && pathname !== '/admin') {
        setAuthState('redirecting');
        router.replace('/admin');
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [pathname, router]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/');
  };

  if (pathname === '/admin') {
    return <>{children}</>;
  }

  if (authState !== 'authed') {
    return (
      <div className="admin-loading">
        <span className="spinner" aria-hidden="true" />
        <span>Verifying session…</span>
      </div>
    );
  }

  return (
    <div className="adm-shell">
      <div className="adm-topbar">
        <button
          type="button"
          onClick={() => setSidebarOpen((o) => !o)}
          className="adm-topbar__btn"
          aria-label={sidebarOpen ? 'Close admin navigation' : 'Open admin navigation'}
          aria-expanded={sidebarOpen}
        >
          {sidebarOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
        </button>
        <span className="adm-topbar__brand">DC-EPOXY Admin</span>
        <span style={{ width: 38 }} aria-hidden="true" />
      </div>

      {sidebarOpen && (
        <div
          className="adm-overlay"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside className={`adm-sidebar ${sidebarOpen ? 'adm-sidebar--open' : ''}`} aria-label="Admin sidebar">
        <div className="adm-sidebar__head">
          <div className="adm-sidebar__brand">DC<span>-</span>EPOXY</div>
          <p className="adm-sidebar__sub">Admin Panel</p>
        </div>

        <nav className="adm-nav" aria-label="Admin navigation">
          {navItems.map(({ to, icon: Icon, label }) => {
            const active = pathname === to;
            return (
              <Link
                key={to}
                href={to}
                className={`adm-nav__link ${active ? 'adm-nav__link--active' : ''}`}
                aria-current={active ? 'page' : undefined}
              >
                <Icon size={18} aria-hidden="true" />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        <button type="button" onClick={handleLogout} className="adm-logout">
          <LogOut size={18} aria-hidden="true" />
          <span>Logout</span>
        </button>
      </aside>

      <main className="adm-main">{children}</main>
    </div>
  );
}
