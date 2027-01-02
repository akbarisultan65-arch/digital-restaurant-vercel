import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertTriangle, BarChart3, Bell, ChefHat, Flame, X } from 'lucide-react';
import { LiveOrders } from '../components/LiveOrders';
import { useLang } from '../context/LangContext';
import { useStore } from '../context/StoreContext';
import { useRoleNotifications } from '../useRoleNotifications';
import type { OrderStatus } from '../types';

export function StationView({ station }: { station: 'kitchen' | 'canteen' | 'waiter' }) {
  const { slug } = useParams<{ slug: string }>();
  const { t, lang } = useLang();
  const { restaurantBySlug, ordersOf, setOrderStatus } = useStore();

  const [alertsOpen, setAlertsOpen] = useState(false);
  const [seenCount, setSeenCount] = useState(0);

  const restaurant = slug ? restaurantBySlug(slug) : undefined;
  const orders = restaurant ? ordersOf(restaurant.id) : [];

  const notifications = useRoleNotifications(restaurant?.id || '', station);
  const unreadCount = Math.max(0, notifications.length - seenCount);

  const title =
    station === 'kitchen'
      ? t('station.title')
      : station === 'canteen'
        ? t('station.canteenTitle')
        : t('station.waiterTitle');
  const subtitle =
    station === 'kitchen'
      ? t('station.subtitle')
      : station === 'canteen'
        ? t('station.canteenSubtitle')
        : t('station.waiterSubtitle');
  const Icon = station === 'kitchen' ? ChefHat : station === 'canteen' ? Flame : BarChart3;

  const counts = useMemo(() => {
    const pending = orders.filter((o) => o.status === 'new' || o.status === 'preparing').length;
    const ready = orders.filter((o) => o.status === 'ready').length;
    return { pending, ready };
  }, [orders]);

  function toggleAlerts() {
    setAlertsOpen((prev) => {
      const next = !prev;
      if (next) setSeenCount(notifications.length);
      return next;
    });
  }

  function handleStatusChange(orderId: string, status: OrderStatus) {
    setOrderStatus(orderId, status);
  }

  if (!restaurant) {
    return (
      <div className="mx-auto max-w-md px-4 pt-32 pb-20 text-center">
        <div className="glass-card rounded-3xl p-8">
          <AlertTriangle className="mx-auto mb-4 h-12 w-12 text-amber-400" />
          <h1 className="text-xl font-extrabold">{t('common.notFound')}</h1>
          <Link to="/" className="btn-primary mt-6">{t('common.backHome')}</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pt-24 pb-20 sm:px-6">
      <div className="glass-card mb-6 flex flex-wrap items-center gap-4 rounded-3xl p-6 animate-fade-up">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-400">
          <Icon className="h-7 w-7" />
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-xl font-extrabold sm:text-2xl">{title}</h1>
          <p className="truncate text-sm text-cream-300/70">
            {restaurant.name.en} — {subtitle}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={toggleAlerts}
            className="btn-secondary relative !px-3.5 !py-2 text-xs"
            title="اعلان‌های زنده"
          >
            <Bell className="h-4 w-4 text-amber-400" />
            <span>اعلان‌ها</span>
            {unreadCount > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-400 px-1.5 text-[11px] font-extrabold text-ember-950">
                {unreadCount}
              </span>
            )}
          </button>
          <span className="chip bg-sky-500/15 text-sky-300">{counts.pending} {t('orders.newCount')}</span>
          <span className="chip bg-emerald-500/15 text-emerald-300">{counts.ready} {t('orders.status.ready')}</span>
        </div>
      </div>

      {alertsOpen && (
        <div className="glass-card mb-6 rounded-3xl p-5 animate-fade-in">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-amber-300">آخرین اعلان‌های زنده ({notifications.length})</h2>
            <button type="button" onClick={() => setAlertsOpen(false)} className="btn-ghost !p-1.5">
              <X className="h-4 w-4" />
            </button>
          </div>
          {notifications.length === 0 ? (
            <p className="text-xs text-cream-300/60">هنوز اعلان جدیدی در این بخش ثبت نشده است.</p>
          ) : (
            <div className="space-y-2">
              {notifications.slice(0, 10).map((n, idx) => (
                <div
                  key={n.id || `${n.created_at || 'notif'}-${idx}`}
                  className="flex items-start justify-between gap-3 rounded-2xl bg-white/[0.04] px-4 py-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-cream-100">{n.title || 'سفارش جدید'}</p>
                    {n.message && <p className="mt-0.5 text-cream-300/75">{n.message}</p>}
                  </div>
                  <span className="chip shrink-0 bg-amber-400/15 text-amber-300">{n.target_role || station}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {restaurant.status === 'suspended' && (
        <div className="mb-6 flex items-center gap-3 rounded-2xl border border-red-400/30 bg-red-500/10 px-5 py-4 text-sm text-red-200">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          {t('dash.suspendedBanner')}
        </div>
      )}

      <LiveOrders
        orders={orders}
        filterStation={station}
        onStatusChange={handleStatusChange}
        onAdvance={(o) => {
          if (station === 'waiter') {
            setOrderStatus(o.id, 'delivered');
          } else {
            const next: OrderStatus =
              o.status === 'new' ? 'preparing' : o.status === 'preparing' ? 'ready' : 'delivered';
            setOrderStatus(o.id, next);
          }
        }}
        emptyText={station === 'waiter' ? t('station.waiterEmpty') : undefined}
      />

      <p className="mt-10 text-center text-xs text-cream-300/50" dir={lang === 'en' ? 'ltr' : 'rtl'}>
        {t('brand')} — {restaurant.slug}
      </p>
    </div>
  );
}
