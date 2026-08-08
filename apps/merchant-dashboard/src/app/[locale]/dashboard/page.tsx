'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import {
  Store as StoreIcon,
  BarChart3,
  ShoppingCart,
  Package,
  LayoutTemplate,
  LogOut,
  Loader2,
  User as UserIcon,
  Folder,
  Settings,
} from 'lucide-react';
import { getCurrentUser, signOut, type AuthUser } from '@/lib/auth';
import { getMyStore, type Store } from '@/lib/api';

export default function DashboardPage() {
  const t = useTranslations('Dashboard');
  const locale = useLocale();
  const router = useRouter();

  const [user, setUser] = useState<AuthUser | null>(null);
  const [store, setStore] = useState<Store | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      const currentUser = await getCurrentUser();
      if (cancelled) return;

      if (!currentUser) {
        // Not authenticated — redirect to login.
        router.replace(`/${locale}/auth/login`);
        return;
      }

      setUser(currentUser);

      // Check if the merchant has a store.
      try {
        const myStore = await getMyStore();
        if (cancelled) return;
        setStore(myStore);
      } catch {
        // No store yet — redirect to store creation.
        if (!cancelled) {
          router.replace(`/${locale}/store/create`);
          return;
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [locale, router]);

  const handleSignOut = async () => {
    await signOut();
    router.replace(`/${locale}/auth/login`);
    router.refresh();
  };

  if (loading) {
    return (
      <main className="merchant flex min-h-screen items-center justify-center bg-surface">
        <Loader2 className="h-8 w-8 animate-spin text-tertiary" />
      </main>
    );
  }

  const navItems = [
    {
      href: `/${locale}/dashboard`,
      label: t('navOverview'),
      icon: BarChart3,
      active: true,
    },
    {
      href: `/${locale}/products`,
      label: t('navProducts'),
      icon: Package,
      active: false,
    },
    {
      href: `/${locale}/categories`,
      label: t('navCategories'),
      icon: Folder,
      active: false,
    },
    {
      href: `/${locale}/builder`,
      label: t('navBuilder'),
      icon: LayoutTemplate,
      active: false,
    },
    {
      href: `/${locale}/orders`,
      label: t('navOrders'),
      icon: ShoppingCart,
      active: false,
    },
    {
      href: `/${locale}/store/settings`,
      label: t('navStoreSettings'),
      icon: Settings,
      active: false,
    },
  ];

  const productCount = store?._count?.products ?? 0;
  const orderCount = store?._count?.orders ?? 0;
  const customerCount = store?._count?.customers ?? 0;


  return (
    <div className="merchant flex min-h-screen bg-surface">
      {/* Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-outline-variant bg-surface-container-lowest md:flex">
        <div className="flex items-center gap-3 px-6 py-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-on-primary">
            <StoreIcon className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-on-surface">
              {store?.name ?? 'TegartkON'}
            </p>
            <p className="text-xs text-on-surface-variant">
              {t('merchantDashboard')}
            </p>
          </div>
        </div>

        <nav className="mt-2 flex-1 space-y-1 px-3">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                item.active
                  ? 'bg-primary-container text-on-primary-container'
                  : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
              }`}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="border-t border-outline-variant p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-container-high text-on-surface-variant">
              <UserIcon className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-on-surface">
                {user?.name}
              </p>
              <p className="truncate text-xs text-on-surface-variant">
                {user?.email}
              </p>
            </div>
            <button
              onClick={handleSignOut}
              title={t('signOut')}
              className="rounded-lg p-2 text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1">
        {/* Top bar */}
        <header className="flex items-center justify-between border-b border-outline-variant bg-surface-container-lowest px-6 py-4">
          <h1 className="text-lg font-semibold text-on-surface">
            {t('welcome', { name: user?.name ?? '' })}
          </h1>
          <div className="flex items-center gap-3 md:hidden">
            <button
              onClick={handleSignOut}
              className="btn-dashboard btn-dashboard--secondary"
            >
              <LogOut className="h-4 w-4" />
              {t('signOut')}
            </button>
          </div>
        </header>

        <main className="p-6">
          {/* Stats */}
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="card-dashboard p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-on-surface-variant">
                  {t('statRevenue')}
                </p>
                <BarChart3 className="h-5 w-5 text-tertiary" />
              </div>
              <p className="mt-2 text-2xl font-bold text-on-surface">$0.00</p>
            </div>
            <div className="card-dashboard p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-on-surface-variant">
                  {t('statOrders')}
                </p>
                <ShoppingCart className="h-5 w-5 text-tertiary" />
              </div>
              <p className="mt-2 text-2xl font-bold text-on-surface">
                {orderCount}
              </p>
            </div>
            <div className="card-dashboard p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-on-surface-variant">
                  {t('statProducts')}
                </p>
                <Package className="h-5 w-5 text-tertiary" />
              </div>
              <p className="mt-2 text-2xl font-bold text-on-surface">
                {productCount}
              </p>
            </div>
            <div className="card-dashboard p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-on-surface-variant">
                  {t('statCustomers')}
                </p>
                <UserIcon className="h-5 w-5 text-tertiary" />
              </div>
              <p className="mt-2 text-2xl font-bold text-on-surface">
                {customerCount}
              </p>
            </div>
          </section>

          {/* Quick actions */}
          <section className="mt-8">
            <h2 className="mb-4 text-base font-semibold text-on-surface">
              {t('quickActions')}
            </h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <Link
                href={`/${locale}/products/new`}
                className="card-dashboard group p-6 transition-shadow hover:shadow-tinted"
              >
                <Package className="h-6 w-6 text-tertiary" />
                <h3 className="mt-3 font-medium text-on-surface">
                  {t('actionAddProduct')}
                </h3>
                <p className="mt-1 text-sm text-on-surface-variant">
                  {t('actionAddProductDesc')}
                </p>
              </Link>
              <Link
                href={`/${locale}/categories`}
                className="card-dashboard group p-6 transition-shadow hover:shadow-tinted"
              >
                <Folder className="h-6 w-6 text-tertiary" />
                <h3 className="mt-3 font-medium text-on-surface">
                  {t('actionCategories')}
                </h3>
                <p className="mt-1 text-sm text-on-surface-variant">
                  {t('actionCategoriesDesc')}
                </p>
              </Link>
              <Link
                href={`/${locale}/store/settings`}
                className="card-dashboard group p-6 transition-shadow hover:shadow-tinted"
              >
                <Settings className="h-6 w-6 text-tertiary" />
                <h3 className="mt-3 font-medium text-on-surface">
                  {t('actionStoreSettings')}
                </h3>
                <p className="mt-1 text-sm text-on-surface-variant">
                  {t('actionStoreSettingsDesc')}
                </p>
              </Link>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
