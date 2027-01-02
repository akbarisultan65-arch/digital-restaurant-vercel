import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertCircle, Minus, Plus, Utensils as RestaurantIcon,
  ShoppingBag, X, ChefHat, Flame, QrCode, CheckCircle2, UtensilsCrossed, Receipt,
} from 'lucide-react';
import { useLang } from '../context/LangContext';
import { useStore } from '../context/StoreContext';
import { formatPrice, loc } from '../i18n';
import { getRestaurantTheme } from '../theme';
import { supabase } from '../useRoleNotifications';
import type { CartLine, MenuItem, Order, OrderStatus } from '../types';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const DEFAULT_FOOD_IMAGE = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80';

function statusBadge(status: OrderStatus): { label: string; cls: string } {
  if (status === 'new') return { label: 'در انتظار', cls: 'bg-sky-500/20 text-sky-300 border-sky-400/30' };
  if (status === 'preparing') return { label: 'در حال آماده‌سازی', cls: 'bg-amber-500/20 text-amber-300 border-amber-400/30' };
  if (status === 'ready') return { label: 'آماده تحویل', cls: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30' };
  if (status === 'delivered') return { label: 'تحویل‌شده', cls: 'bg-white/10 text-cream-200 border-white/15' };
  return { label: String(status), cls: 'bg-white/10 text-cream-200 border-white/15' };
}

export function CustomerMenu() {
  const { slug } = useParams<{ slug: string }>();
  const [params] = useSearchParams();
  const tableParam = params.get('table');
  const parsedTable = tableParam ? Number(tableParam) : NaN;
  const tableNumber = Number.isFinite(parsedTable) && parsedTable > 0 ? parsedTable : 0;

  const { t, lang } = useLang();
  const { restaurantBySlug, itemsOf, ordersOf, placeOrder, refreshOrders } = useStore();

  const [cart, setCart] = useState<CartLine[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [myOrdersOpen, setMyOrdersOpen] = useState(false);
  const [orderNote, setOrderNote] = useState('');
  const [itemNotes, setItemNotes] = useState<Record<string, string>>({});
  const [placed, setPlaced] = useState(false);
  const [search, setSearch] = useState('');
  const [activeCat, setActiveCat] = useState<string>('all');
  const [liveNotice, setLiveNotice] = useState<string | null>(null);

  const restaurant = slug ? restaurantBySlug(slug) : undefined;
  const allItems = restaurant ? itemsOf(restaurant.id) : [];

  const suspended = restaurant?.status === 'suspended';
  const canOrder = !!restaurant && !suspended;

  const myOrdersKey = useMemo(
    () => `dr.my_orders.${restaurant?.slug || slug || 'default'}.t${tableNumber}`,
    [restaurant?.slug, slug, tableNumber]
  );

  const [localOrderIds, setLocalOrderIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(myOrdersKey);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(myOrdersKey);
      setLocalOrderIds(raw ? (JSON.parse(raw) as string[]) : []);
    } catch {
      setLocalOrderIds([]);
    }
  }, [myOrdersKey]);

  const restaurantOrders = restaurant ? ordersOf(restaurant.id) : [];

  const myOrders: Order[] = useMemo(() => {
    return restaurantOrders
      .filter((o) => {
        if (localOrderIds.includes(o.id)) return true;
        if (tableNumber > 0 && Number(o.tableNumber) === tableNumber && o.status !== 'delivered') return true;
        return false;
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [restaurantOrders, localOrderIds, tableNumber]);

  const myOrdersTotal = useMemo(() => {
    return myOrders.reduce((sum, o) => {
      const lines = Array.isArray(o.lines) ? o.lines : [];
      const orderSum = lines.reduce(
        (s, l) => s + (Number(l?.price) || 0) * (Number(l?.quantity ?? (l as any)?.qty ?? 1) || 1),
        0
      );
      return sum + (orderSum > 0 ? orderSum : Number((o as any).total) || 0);
    }, 0);
  }, [myOrders]);

  const categories = useMemo(() => {
    const seen = new Map<string, { da: string; ps: string; en: string }>();
    allItems.forEach((item) => {
      const key = item.category.en || 'general';
      if (!seen.has(key)) seen.set(key, item.category);
    });
    return [...seen.values()];
  }, [allItems]);

  const filtered = useMemo(() => {
    let list = allItems;
    if (activeCat !== 'all') list = list.filter((i) => (i.category.en || 'general') === activeCat);
    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (i) => i.name.da.includes(q) || i.name.ps.includes(q) || i.name.en.toLowerCase().includes(q)
      );
    }
    return list;
  }, [allItems, activeCat, search]);

  const cartTotal = cart.reduce((s, l) => s + l.price * l.quantity, 0);
  const cartCount = cart.reduce((s, l) => s + l.quantity, 0);

  useEffect(() => {
    if (restaurant) document.title = `${loc(restaurant.name, lang)} — ${t('menu.title')}`;
  }, [restaurant, lang, t]);

  useEffect(() => {
    const channel = supabase
      .channel(`customer-status-${slug || 'menu'}-${tableNumber}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'notifications' },
        (payload) => {
          const row = payload.new as { target_role?: string; title?: string; message?: string };
          if (row?.target_role === 'customer' && row?.message) {
            setLiveNotice(row.title ? `${row.title}: ${row.message}` : row.message);
            void refreshOrders();
          }
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [slug, tableNumber, refreshOrders]);

  if (!restaurant) {
    return (
      <div className="mx-auto max-w-md px-4 pt-32 pb-20 text-center">
        <div className="glass-card rounded-3xl p-8">
          <AlertCircle className="mx-auto mb-4 h-12 w-12 text-amber-400" />
          <h1 className="text-xl font-extrabold">{t('common.notFound')}</h1>
          <Link to="/" className="btn-primary mt-6">{t('common.backHome')}</Link>
        </div>
      </div>
    );
  }

  const theme = getRestaurantTheme(restaurant.slug);

  function addToCart(item: MenuItem) {
    const safeImage = item.imageUrl || DEFAULT_FOOD_IMAGE;
    setCart((prev) => {
      const found = prev.find((l) => l.itemId === item.id);
      if (found) return prev.map((l) => (l.itemId === item.id ? { ...l, quantity: l.quantity + 1 } : l));
      return [
        ...prev,
        {
          itemId: item.id,
          name: item.name,
          price: item.price,
          quantity: 1,
          station: item.station,
          imageUrl: safeImage,
          note: '',
        },
      ];
    });
  }

  function changeQty(itemId: string, delta: number) {
    setCart((prev) =>
      prev
        .map((l) => (l.itemId === itemId ? { ...l, quantity: l.quantity + delta } : l))
        .filter((l) => l.quantity > 0)
    );
  }

  async function sendOrderNotifications(lines: CartLine[], currentTable: number, total: number, noteText: string) {
    if (!restaurant) return;

    try {
      let dbRestaurantId = restaurant.id;

      if (!UUID_REGEX.test(dbRestaurantId)) {
        const { data } = await supabase
          .from('restaurants')
          .select('id')
          .eq('slug', restaurant.slug || 'demo-restaurant')
          .maybeSingle();

        if (!data?.id) return;
        dbRestaurantId = data.id;
      }

      const hasKitchen = lines.some((l) => l.station === 'kitchen');
      const hasCanteen = lines.some((l) => l.station === 'canteen' || (l.station as string) === 'bar');
      const summary = lines.map((l) => `${loc(l.name, lang)} ×${l.quantity}`).join('، ');
      const noteSuffix = noteText ? ` | یادداشت: ${noteText}` : '';
      const tableTitle = currentTable > 0 ? `میز ${currentTable}` : 'سفارش آنلاین';

      const rows: Array<{
        restaurant_id: string;
        target_role: 'kitchen' | 'canteen' | 'waiter' | 'cashier';
        title: string;
        message: string;
        is_read: boolean;
      }> = [];

      if (hasKitchen) {
        rows.push({
          restaurant_id: dbRestaurantId,
          target_role: 'kitchen',
          title: `سفارش جدید - ${tableTitle}`,
          message: `${summary}${noteSuffix}`,
          is_read: false,
        });
      }

      if (hasCanteen) {
        rows.push({
          restaurant_id: dbRestaurantId,
          target_role: 'canteen',
          title: `سفارش کانتین/بار - ${tableTitle}`,
          message: `${summary}${noteSuffix}`,
          is_read: false,
        });
      }

      rows.push(
        {
          restaurant_id: dbRestaurantId,
          target_role: 'waiter',
          title: `سفارش جدید - ${tableTitle}`,
          message: `${summary}${noteSuffix}`,
          is_read: false,
        },
        {
          restaurant_id: dbRestaurantId,
          target_role: 'cashier',
          title: `سفارش جدید - ${tableTitle}`,
          message: `${summary} — جمع: ${formatPrice(total, lang)}${noteSuffix}`,
          is_read: false,
        }
      );

      const { error } = await supabase.from('notifications').insert(rows);
      if (error) console.warn('Notification insert warning:', error.message);
    } catch (err) {
      console.warn('Notification dispatch failed:', err);
    }
  }

  function submitOrder() {
    if (!restaurant || !canOrder || cart.length === 0) return;

    const linesWithNotes = cart.map((l) => ({
      ...l,
      note: itemNotes[l.itemId] || undefined,
    }));
    const total = cartTotal;
    const cleanNote = orderNote.trim();

    const created = placeOrder({
      restaurantId: restaurant.id,
      tableNumber,
      lines: linesWithNotes,
      note: cleanNote || undefined,
    });

    setLocalOrderIds((prev) => {
      const next = [created.id, ...prev.filter((id) => id !== created.id)];
      try {
        localStorage.setItem(myOrdersKey, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });

    void sendOrderNotifications(linesWithNotes, tableNumber, total, cleanNote);

    setCart([]);
    setOrderNote('');
    setItemNotes({});
    setPlaced(true);
    setCartOpen(false);
  }

  return (
    <div className="pb-32">
      <section className="relative h-56 overflow-hidden sm:h-64">
        <img src={theme.heroImage} alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ember-950 via-ember-950/60 to-ember-950/30" />
        <div className="absolute inset-x-0 bottom-0 mx-auto flex max-w-4xl items-end gap-4 px-4 pb-5 sm:px-6">
          <img
            src={restaurant.logoUrl || DEFAULT_FOOD_IMAGE}
            alt=""
            className="h-20 w-20 rounded-2xl border-2 border-white/20 object-cover shadow-2xl"
          />
          <div className="min-w-0 flex-1 pb-1">
            <h1 className="truncate text-2xl font-extrabold sm:text-3xl">{loc(restaurant.name, lang)}</h1>
            <p className="mt-0.5 truncate text-sm text-cream-200/85">{loc(restaurant.slogan, lang)}</p>
          </div>
          <span className="chip shrink-0 bg-amber-400 text-ember-950 shadow-lg">
            <QrCode className="h-3.5 w-3.5" />
            {tableNumber > 0 ? `${t('menu.tableLabel')} ${tableNumber}` : 'سفارش آنلاین'}
          </span>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 pt-6 sm:px-6">
        {liveNotice && (
          <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-3 text-sm text-emerald-100 animate-fade-in">
            <span>{liveNotice}</span>
            <button onClick={() => setLiveNotice(null)} className="text-emerald-200 hover:text-white">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {suspended && (
          <div className="mb-5 flex items-center gap-3 rounded-2xl border border-red-400/30 bg-red-500/10 px-5 py-4 text-sm text-red-200 animate-fade-in">
            <AlertCircle className="h-5 w-5 shrink-0" />
            {t('menu.suspended')}
          </div>
        )}

        <div className="glass-card mb-4 flex items-center gap-2 rounded-2xl p-2">
          <RestaurantIcon className="ms-2 h-4 w-4 shrink-0 text-cream-300/60" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('menu.search')}
            className="w-full bg-transparent py-2 text-sm outline-none placeholder:text-cream-300/50"
          />
        </div>

        <div className="scrollbar-thin mb-6 flex gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => setActiveCat('all')}
            className={`chip shrink-0 border transition-all ${
              activeCat === 'all' ? 'border-amber-400/50 bg-amber-400/20 text-amber-300' : 'border-white/10 bg-white/5 text-cream-200 hover:bg-white/10'
            }`}
          >
            {t('common.viewAll')}
          </button>
          {categories.map((cat) => {
            const key = cat.en || 'general';
            return (
              <button
                key={key}
                onClick={() => setActiveCat(key)}
                className={`chip shrink-0 border transition-all ${
                  activeCat === key ? 'border-amber-400/50 bg-amber-400/20 text-amber-300' : 'border-white/10 bg-white/5 text-cream-200 hover:bg-white/10'
                }`}
              >
                {loc(cat, lang) || key}
              </button>
            );
          })}
        </div>

        {filtered.length === 0 ? (
          <div className="glass-card rounded-3xl px-6 py-14 text-center">
            <UtensilsCrossed className="mx-auto mb-3 h-10 w-10 text-cream-300/30" />
            <p className="text-cream-300/70">{t('menu.allSold')}</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {filtered.map((item, i) => (
              <div
                key={item.id}
                className="glass-card glass-card-hover flex overflow-hidden rounded-2xl animate-fade-up"
                style={{ animationDelay: `${i * 40}ms` }}
              >
                <img
                  src={item.imageUrl || DEFAULT_FOOD_IMAGE}
                  alt={loc(item.name, lang)}
                  loading="lazy"
                  className="h-28 w-28 shrink-0 object-cover sm:h-32 sm:w-32"
                />
                <div className="flex min-w-0 flex-1 flex-col p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="truncate text-sm font-bold sm:text-base">{loc(item.name, lang)}</h3>
                    <span
                      className={`chip shrink-0 ${item.station === 'kitchen' ? 'bg-sky-500/20 text-sky-300' : 'bg-violet-500/20 text-violet-300'}`}
                      title={item.station === 'kitchen' ? t('menu.stationKitchen') : t('menu.stationCanteen')}
                    >
                      {item.station === 'kitchen' ? <ChefHat className="h-3 w-3" /> : <Flame className="h-3 w-3" />}
                    </span>
                  </div>
                  <p className="mt-0.5 line-clamp-2 text-xs text-cream-300/70">{loc(item.description, lang)}</p>
                  <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                    <span className="text-sm font-extrabold text-amber-400">{formatPrice(item.price, lang)}</span>
                    {item.available && canOrder ? (
                      <button
                        onClick={() => addToCart(item)}
                        className="btn-primary !px-3 !py-1.5 text-xs"
                      >
                        <Plus className="h-4 w-4" />
                        {t('menu.addToCart')}
                      </button>
                    ) : !item.available ? (
                      <span className="chip bg-red-500/15 text-red-300">{t('menu.unavailable')}</span>
                    ) : null}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* دکمه شناور سبد خرید یا سفارش‌های من (صورتحساب تا زمان تسویه) */}
      <div className="fixed bottom-5 start-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rtl:translate-x-1/2">
        {myOrders.length > 0 && !cartOpen && !myOrdersOpen && (
          <button
            onClick={() => setMyOrdersOpen(true)}
            className="btn-secondary shadow-2xl border border-amber-400/40 bg-ember-950/90 backdrop-blur"
          >
            <Receipt className="h-4 w-4 text-amber-400" />
            سفارش‌های من ({myOrders.length})
            <span className="ms-1 text-amber-300">· {formatPrice(myOrdersTotal, lang)}</span>
          </button>
        )}

        {cartCount > 0 && !cartOpen && !placed && canOrder && (
          <button
            onClick={() => setCartOpen(true)}
            className="btn-primary animate-badge-pop shadow-2xl shadow-amber-900/50"
          >
            <ShoppingBag className="h-5 w-5" />
            {t('menu.viewCart')} ({cartCount})
            <span className="ms-1">· {formatPrice(cartTotal, lang)}</span>
          </button>
        )}
      </div>

      {/* مودال سفارش‌های من / صورتحساب زنده */}
      {myOrdersOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center sm:justify-center animate-fade-in">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setMyOrdersOpen(false)} />
          <div className="glass-card relative max-h-[85vh] w-full overflow-y-auto rounded-t-3xl p-6 sm:max-w-lg sm:rounded-3xl animate-fade-up">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-extrabold flex items-center gap-2">
                <Receipt className="h-5 w-5 text-amber-400" />
                سفارش‌های من و صورتحساب
              </h2>
              <button onClick={() => setMyOrdersOpen(false)} className="btn-ghost">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3">
              {myOrders.map((order) => {
                const badge = statusBadge(order.status);
                const lines = Array.isArray(order.lines) ? order.lines : [];
                const orderSum = lines.reduce(
                  (s, l) => s + (Number(l?.price) || 0) * (Number(l?.quantity ?? (l as any)?.qty ?? 1) || 1),
                  0
                );
                const total = orderSum > 0 ? orderSum : Number((order as any).total) || 0;
                const note = (order as any).note || '';

                return (
                  <div key={order.id} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="text-xs text-cream-300/70">
                        {new Date(order.createdAt).toLocaleTimeString('fa-AF', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <span className={`chip border ${badge.cls}`}>{badge.label}</span>
                    </div>
                    <div className="space-y-1.5">
                      {lines.map((line, idx) => (
                        <div key={idx} className="flex items-center justify-between text-sm">
                          <span className="truncate font-semibold">
                            {typeof line?.name === 'string' ? line.name : loc(line?.name, lang)} ×{line?.quantity ?? 1}
                          </span>
                          <span className="text-xs text-amber-300">
                            {formatPrice((Number(line?.price) || 0) * (Number(line?.quantity) || 1), lang)}
                          </span>
                        </div>
                      ))}
                    </div>
                    {note && (
                      <p className="mt-2 rounded-lg bg-amber-400/10 px-2.5 py-1.5 text-xs text-amber-200">
                        یادداشت: {note}
                      </p>
                    )}
                    <div className="mt-2 flex items-center justify-between border-t border-white/10 pt-2 text-xs">
                      <span className="text-cream-300/70">جمع این سفارش</span>
                      <span className="font-bold text-amber-400">{formatPrice(total, lang)}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 flex items-center justify-between rounded-2xl border border-amber-400/30 bg-amber-400/10 p-4">
              <span className="text-sm font-bold text-amber-200">جمع کل قابل پرداخت نزد صندوق‌دار</span>
              <span className="text-lg font-extrabold text-amber-300">{formatPrice(myOrdersTotal, lang)}</span>
            </div>
          </div>
        </div>
      )}

      {cartOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center sm:justify-center animate-fade-in">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setCartOpen(false)} />
          <div className="glass-card relative max-h-[85vh] w-full overflow-y-auto rounded-t-3xl p-6 sm:max-w-lg sm:rounded-3xl animate-fade-up">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-extrabold">{t('menu.cart')}</h2>
              <button onClick={() => setCartOpen(false)} className="btn-ghost">
                <X className="h-5 w-5" />
              </button>
            </div>

            {cart.length === 0 ? (
              <div className="py-10 text-center">
                <ShoppingBag className="mx-auto mb-3 h-10 w-10 text-cream-300/30" />
                <p className="font-semibold">{t('menu.cartEmpty')}</p>
                <p className="mt-1 text-sm text-cream-300/60">{t('menu.cartEmptyHint')}</p>
              </div>
            ) : (
              <>
                <div className="space-y-3">
                  {cart.map((line) => (
                    <div key={line.itemId} className="flex items-center gap-3 rounded-2xl bg-white/[0.04] p-3">
                      <img src={line.imageUrl || DEFAULT_FOOD_IMAGE} alt="" className="h-14 w-14 rounded-xl object-cover" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold">{loc(line.name, lang)}</p>
                        <p className="text-xs text-amber-400">{formatPrice(line.price, lang)}</p>
                        <input
                          value={itemNotes[line.itemId] || ''}
                          onChange={(e) => setItemNotes((n) => ({ ...n, [line.itemId]: e.target.value }))}
                          placeholder={t('menu.itemNotePlaceholder')}
                          className="field-input mt-2 !py-1.5 text-xs"
                        />
                      </div>
                      <div className="flex flex-col items-center gap-1">
                        <button onClick={() => changeQty(line.itemId, 1)} className="btn-ghost !px-2"><Plus className="h-4 w-4" /></button>
                        <span className="text-sm font-extrabold">{line.quantity}</span>
                        <button onClick={() => changeQty(line.itemId, -1)} className="btn-ghost !px-2"><Minus className="h-4 w-4" /></button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-4">
                  <label className="field-label">{t('menu.notes')}</label>
                  <textarea
                    className="field-input min-h-20"
                    value={orderNote}
                    onChange={(e) => setOrderNote(e.target.value)}
                    placeholder={t('menu.notesPlaceholder')}
                  />
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
                  <span className="text-sm text-cream-300/70">{t('menu.total')}</span>
                  <span className="text-xl font-extrabold text-amber-400">{formatPrice(cartTotal, lang)}</span>
                </div>

                <button onClick={submitOrder} className="btn-primary mt-4 w-full !py-3 text-base">
                  <CheckCircle2 className="h-5 w-5" />
                  {t('menu.placeOrder')}
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {placed && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" />
          <div className="glass-card relative w-full max-w-sm rounded-3xl p-8 text-center animate-fade-up">
            <CheckCircle2 className="mx-auto mb-4 h-16 w-16 text-emerald-400" />
            <h2 className="text-xl font-extrabold">{t('menu.orderPlaced')}</h2>
            <p className="mt-2 text-sm text-cream-300/70">{t('menu.orderPlacedHint')}</p>
            <button
              onClick={() => {
                setPlaced(false);
                setMyOrdersOpen(true);
              }}
              className="btn-primary mt-6 w-full"
            >
              مشاهده سفارش‌ها و صورتحساب
            </button>
            <button onClick={() => setPlaced(false)} className="btn-secondary mt-3 w-full">
              {t('menu.newOrder')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
