import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle, BarChart3, Building2, CheckCircle2, Coffee, ShieldCheck, TrendingUp, UtensilsCrossed,
} from 'lucide-react';
import { useLang } from '../context/LangContext';
import { useStore } from '../context/StoreContext';
import { formatPrice, loc } from '../i18n';

export function SuperAdmin() {
  const { t, lang } = useLang();
  const { session, restaurants, menuItems, orders, setRestaurantStatus, logout } = useStore();
  const navigate = useNavigate();

  const kpis = useMemo(() => {
    const activeSubs = restaurants.filter((r) => r.subscriptionActive).length;
    const revenue = orders
      .filter((o) => o.status !== 'cancelled')
      .reduce((s, o) => s + (o.lines ?? []).reduce((ls, l) => ls + (l?.price ?? 0) * (l?.quantity ?? 0), 0), 0);
    return { total: restaurants.length, activeSubs, orders: orders.length, revenue };
  }, [restaurants, orders]);

  if (!session || session.role !== 'super-admin') {
    return (
      <div className="mx-auto max-w-md px-4 pt-32 pb-20 text-center">
        <div className="glass-card rounded-3xl p-8">
          <AlertTriangle className="mx-auto mb-4 h-12 w-12 text-amber-400" />
          <h1 className="text-xl font-extrabold">{t('owner.err.select')}</h1>
          <Link to="/login" className="btn-primary mt-6">{t('owner.login')}</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pt-24 pb-20 sm:px-6">
      <div className="glass-card mb-6 flex flex-wrap items-center gap-4 rounded-3xl p-6 animate-fade-up">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-400">
          <ShieldCheck className="h-7 w-7" />
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="text-xl font-extrabold sm:text-2xl">{t('super.title')}</h1>
          <p className="truncate text-sm text-cream-300/70">{t('super.subtitle')}</p>
        </div>
        <button
          onClick={() => { logout(); navigate('/'); }}
          className="btn-secondary !px-3 !py-2 text-xs"
        >
          {t('nav.logout')}
        </button>
      </div>

      {/* KPIs */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: Building2, value: kpis.total, label: t('super.kpi.restaurants') },
          { icon: CheckCircle2, value: kpis.activeSubs, label: t('super.kpi.subscriptions') },
          { icon: BarChart3, value: kpis.orders, label: t('super.kpi.orders') },
          { icon: TrendingUp, value: formatPrice(kpis.revenue, lang), label: t('super.kpi.revenue') },
        ].map((k, i) => (
          <div key={i} className="glass-card glass-card-hover rounded-3xl p-5 text-center animate-fade-up" style={{ animationDelay: `${i * 60}ms` }}>
            <k.icon className="mx-auto mb-2 h-6 w-6 text-amber-400" />
            <p className="text-2xl font-extrabold">{k.value}</p>
            <p className="mt-0.5 text-xs text-cream-300/70">{k.label}</p>
          </div>
        ))}
      </div>

      {/* Restaurants table */}
      <div className="glass-card overflow-hidden rounded-3xl">
        <div className="border-b border-white/10 px-6 py-4">
          <h2 className="font-bold">{t('super.restaurants')}</h2>
          <p className="mt-0.5 text-xs text-cream-300/60">{t('super.suspendedNote')}</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b border-white/10 text-start text-xs uppercase tracking-wider text-cream-300/60">
                <th className="px-6 py-3 text-start">{t('add.name')}</th>
                <th className="px-6 py-3 text-start">{t('super.owner')}</th>
                <th className="px-6 py-3 text-start">{t('super.orders')}</th>
                <th className="px-6 py-3 text-start">{t('menu.table.price')}</th>
                <th className="px-6 py-3 text-start">{t('super.subscription')}</th>
                <th className="px-6 py-3 text-end">{t('menu.table.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {restaurants.map((r) => {
                const count = orders.filter((o) => o.restaurantId === r.id).length;
                const revenue = orders
                  .filter((o) => o.restaurantId === r.id && o.status !== 'cancelled')
                  .reduce((s, o) => s + (o.lines ?? []).reduce((ls, l) => ls + (l?.price ?? 0) * (l?.quantity ?? 0), 0), 0);
                const items = menuItems.filter((m) => m.restaurantId === r.id).length;
                return (
                  <tr key={r.id} className="border-b border-white/5 transition-colors hover:bg-white/[0.03]">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img src={r.logoUrl} alt="" className="h-10 w-10 rounded-xl object-cover" />
                        <div className="min-w-0">
                          <Link to={`/r/${r.slug}`} className="block truncate font-bold hover:text-amber-400">
                            {loc(r.name, lang)}
                          </Link>
                          <span className="text-xs text-cream-300/60" dir="ltr">/r/{r.slug} · {items} {t('common.items')}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs" dir="ltr">{r.ownerEmail}</td>
                    <td className="px-6 py-4">{count}</td>
                    <td className="px-6 py-4 text-amber-400">{formatPrice(revenue, lang)}</td>
                    <td className="px-6 py-4">
                      <span className={`chip ${r.subscriptionActive ? 'bg-emerald-500/15 text-emerald-300' : 'bg-red-500/15 text-red-300'}`}>
                        {r.subscriptionActive ? t('super.active') : t('super.suspended')}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-end">
                      {r.subscriptionActive ? (
                        <button onClick={() => setRestaurantStatus(r.id, false)} className="btn-danger">
                          {t('super.suspend')}
                        </button>
                      ) : (
                        <button onClick={() => setRestaurantStatus(r.id, true)} className="btn-secondary !px-4 !py-2 text-xs">
                          <Coffee className="h-3.5 w-3.5" />
                          {t('super.activate')}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
