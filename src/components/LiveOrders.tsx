import { CheckCircle2, ChevronRight, ClipboardList, Flame, ChefHat, Utensils } from 'lucide-react';
import { useLang } from '../context/LangContext';
import { loc, formatPrice } from '../i18n';
import type { Order, OrderStatus } from '../types';

interface Props {
  orders: Order[];
  onAdvance: (order: Order) => void;
  onStatusChange?: (orderId: string, status: OrderStatus) => void;
  filterStation?: 'kitchen' | 'canteen' | 'waiter';
  emptyText?: string;
}

const statusStyle: Record<string, string> = {
  new: 'bg-sky-500/15 text-sky-300 border-sky-400/30',
  preparing: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
  ready: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
  delivered: 'bg-white/5 text-cream-300/70 border-white/10',
  cancelled: 'bg-red-500/15 text-red-300 border-red-400/30',
};

const QUICK_STATUSES: Array<{ value: OrderStatus; labelFa: string }> = [
  { value: 'new', labelFa: 'در انتظار' },
  { value: 'preparing', labelFa: 'در حال آماده‌سازی' },
  { value: 'ready', labelFa: 'آماده' },
];

export function LiveOrders({ orders, onAdvance, onStatusChange, filterStation, emptyText }: Props) {
  const { t, lang } = useLang();

  const visible = orders
    .filter((o) => o.status !== 'cancelled')
    .filter((o) => {
      const lines = Array.isArray(o.lines) ? o.lines : [];
      if (filterStation === 'waiter') return o.status === 'ready';
      if (filterStation === 'kitchen') {
        if (o.status === 'delivered') return false;
        const hasStationTag = lines.some((l) => l?.station === 'kitchen' || l?.station === 'canteen');
        return hasStationTag ? lines.some((l) => l?.station === 'kitchen') : true;
      }
      if (filterStation === 'canteen') {
        if (o.status === 'delivered') return false;
        const hasStationTag = lines.some((l) => l?.station === 'kitchen' || l?.station === 'canteen');
        return hasStationTag ? lines.some((l) => l?.station === 'canteen') : true;
      }
      return true;
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  if (visible.length === 0) {
    return (
      <div className="glass-card rounded-3xl px-6 py-14 text-center animate-fade-in">
        <ClipboardList className="mx-auto mb-3 h-10 w-10 text-cream-300/30" />
        <p className="font-semibold">{emptyText || t('orders.empty')}</p>
        <p className="mt-1 text-sm text-cream-300/60">{t('orders.emptyHint')}</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {visible.map((order, i) => {
        const lines = Array.isArray(order.lines) ? order.lines : [];
        const hasStationTag = lines.some((l) => l?.station === 'kitchen' || l?.station === 'canteen');
        const relevant =
          (filterStation === 'kitchen' || filterStation === 'canteen') && hasStationTag
            ? lines.filter((l) => l?.station === filterStation)
            : lines;

        const computedTotal = lines.reduce(
          (s, l) => s + (Number(l?.price) || 0) * (Number(l?.quantity ?? (l as any)?.qty ?? 0) || 0),
          0
        );
        const total = computedTotal > 0 ? computedTotal : Number((order as any).total) || 0;
        const orderNote =
          (order as any).note || (order as any).notes || (order as any).customerNote || '';

        return (
          <div
            key={order.id}
            className="glass-card rounded-3xl p-5 animate-order-in"
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="chip bg-amber-400/15 text-amber-300">
                <Utensils className="h-3 w-3" />
                {t('orders.table')} {order.tableNumber}
              </span>
              <span className={`chip border ${statusStyle[order.status] || statusStyle.new}`}>
                {t(`orders.status.${order.status}`)}
              </span>
            </div>

            <div className="space-y-2">
              {relevant.map((line, li) => {
                const qty = Number(line?.quantity ?? (line as any)?.qty ?? 1) || 1;
                const price = Number(line?.price) || 0;
                return (
                  <div key={li} className="flex items-center gap-3 rounded-xl bg-white/[0.04] px-3 py-2">
                    {line?.station === 'canteen' ? (
                      <Flame className="h-4 w-4 shrink-0 text-violet-400" />
                    ) : (
                      <ChefHat className="h-4 w-4 shrink-0 text-sky-400" />
                    )}
                    <span className="flex-1 truncate text-sm font-semibold">
                      {typeof line?.name === 'string' ? line.name : loc(line?.name, lang)}
                    </span>
                    <span className="text-xs font-bold text-cream-200">×{qty}</span>
                    <span className="text-xs text-cream-300/70">{formatPrice(price * qty, lang)}</span>
                  </div>
                );
              })}
            </div>

            {orderNote && (
              <p className="mt-3 rounded-xl bg-amber-400/10 px-3 py-2 text-xs text-amber-200">
                {t('orders.note')}: {orderNote}
              </p>
            )}

            <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3">
              <span className="text-xs text-cream-300/60">
                {new Date(order.createdAt).toLocaleTimeString(lang === 'en' ? 'en-US' : 'fa-AF', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
              <span className="text-sm font-extrabold text-amber-400">
                {t('orders.total')}: {formatPrice(total, lang)}
              </span>
            </div>

            {filterStation !== 'waiter' && onStatusChange && (
              <div className="mt-3 grid grid-cols-3 gap-1.5">
                {QUICK_STATUSES.map((st) => {
                  const active = order.status === st.value;
                  return (
                    <button
                      key={st.value}
                      type="button"
                      onClick={() => onStatusChange(order.id, st.value)}
                      className={`rounded-xl border px-2 py-2 text-[11px] font-bold transition ${
                        active
                          ? 'border-amber-400 bg-amber-400 text-ember-950'
                          : 'border-white/10 bg-white/[0.04] text-cream-200 hover:bg-white/[0.1]'
                      }`}
                    >
                      {st.labelFa}
                    </button>
                  );
                })}
              </div>
            )}

            {filterStation === 'waiter' ? (
              <button
                type="button"
                onClick={() => onAdvance(order)}
                className="btn-primary mt-4 w-full !py-2.5"
              >
                <CheckCircle2 className="h-4 w-4" />
                {t('station.confirmDelivered')}
              </button>
            ) : (
              order.status !== 'delivered' && (
                <button
                  type="button"
                  onClick={() => onAdvance(order)}
                  className="btn-secondary mt-3 w-full !py-2.5"
                >
                  {t('orders.advance')}
                  <ChevronRight className="h-4 w-4 rtl:rotate-180" />
                </button>
              )
            )}
          </div>
        );
      })}
    </div>
  );
}
