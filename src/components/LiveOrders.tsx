import { CheckCircle2, ChefHat, ChevronRight, ClipboardList, Flame, Utensils } from 'lucide-react';
import { useLang } from '../context/LangContext';
import { loc, formatPrice } from '../i18n';
import type { Order } from '../types';

interface Props {
  orders: Order[];
  onAdvance: (order: Order) => void;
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

export function LiveOrders({ orders, onAdvance, filterStation, emptyText }: Props) {
  const { t, lang } = useLang();

  const visible = orders
    .filter((o) => o.status !== 'cancelled')
    .filter((o) => {
      if (filterStation === 'waiter') return o.status === 'ready';
      if (filterStation === 'kitchen') return o.status !== 'delivered' && o.lines.some((l) => l.station === 'kitchen');
      if (filterStation === 'canteen') return o.status !== 'delivered' && o.lines.some((l) => l.station === 'canteen');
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
        const relevant = filterStation === 'kitchen' || filterStation === 'canteen'
          ? order.lines.filter((l) => l.station === filterStation)
          : order.lines;
        const total = (order.lines ?? []).reduce((s, l) => s + (l?.price ?? 0) * (l?.quantity ?? 0), 0);
        return (
          <div key={order.id} className="glass-card rounded-3xl p-5 animate-order-in" style={{ animationDelay: `${i * 60}ms` }}>
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="chip bg-amber-400/15 text-amber-300">
                <Utensils className="h-3 w-3" />
                {t('orders.table')} {order.tableNumber}
              </span>
              <span className={`chip border ${statusStyle[order.status]}`}>
                {t(`orders.status.${order.status}`)}
              </span>
            </div>

            <div className="space-y-2">
              {relevant.map((line, li) => (
                <div key={li} className="flex items-center gap-3 rounded-xl bg-white/[0.04] px-3 py-2">
                  {line.station === 'kitchen' ? (
                    <ChefHat className="h-4 w-4 shrink-0 text-sky-400" />
                  ) : (
                    <Flame className="h-4 w-4 shrink-0 text-violet-400" />
                  )}
                  <span className="flex-1 truncate text-sm font-semibold">{loc(line.name, lang)}</span>
                  <span className="text-xs font-bold text-cream-200">×{line.quantity}</span>
                  <span className="text-xs text-cream-300/70">{formatPrice(line.price * line.quantity, lang)}</span>
                </div>
              ))}
            </div>

            {order.note && (
              <p className="mt-3 rounded-xl bg-amber-400/10 px-3 py-2 text-xs text-amber-200">
                {t('orders.note')}: {order.note}
              </p>
            )}

            <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3">
              <span className="text-xs text-cream-300/60">
                {new Date(order.createdAt).toLocaleTimeString(lang === 'en' ? 'en-US' : 'fa-AF', { hour: '2-digit', minute: '2-digit' })}
              </span>
              <span className="text-sm font-extrabold text-amber-400">
                {t('orders.total')}: {formatPrice(total, lang)}
              </span>
            </div>

            {filterStation === 'waiter' ? (
              <button onClick={() => onAdvance(order)} className="btn-primary mt-4 w-full !py-2.5">
                <CheckCircle2 className="h-4 w-4" />
                {t('station.confirmDelivered')}
              </button>
            ) : (
              order.status !== 'delivered' && (
                <button onClick={() => onAdvance(order)} className="btn-secondary mt-4 w-full !py-2.5">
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
