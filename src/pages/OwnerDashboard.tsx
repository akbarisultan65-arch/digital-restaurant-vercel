import { useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle, BarChart3, Bell, CheckCircle2, Eye, LayoutDashboard,
  Lock, LogOut, Pencil, Plus, QrCode, Trash2, Unlock, Upload, UtensilsCrossed, X,
} from 'lucide-react';
import { useLang } from '../context/LangContext';
import { useStore } from '../context/StoreContext';
import { loc, formatPrice } from '../i18n';
import type { Localized, MenuItem, Order, OrderStatus, Station } from '../types';
import { QRPanel } from '../components/QRPanel';
import { LiveOrders } from '../components/LiveOrders';
import { useRoleNotifications } from '../useRoleNotifications';

const emptyLocalized: Localized = { da: '', ps: '', en: '' };

interface ItemForm {
  name: Localized;
  description: Localized;
  price: string;
  category: Localized;
  imageUrl: string;
  available: boolean;
  station: Station;
}

const blankForm: ItemForm = {
  name: { ...emptyLocalized },
  description: { ...emptyLocalized },
  price: '',
  category: { ...emptyLocalized },
  imageUrl: '',
  available: true,
  station: 'kitchen',
};

const DEFAULT_FOOD_IMG =
  'https://images.pexels.com/photos/32965430/pexels-photo-32965430.jpeg?auto=compress&cs=tinysrgb&w=640';

const ORDER_STATUS_BUTTONS: Array<{ value: OrderStatus; label: string }> = [
  { value: 'new', label: 'در انتظار' },
  { value: 'preparing', label: 'در حال آماده‌سازی' },
  { value: 'ready', label: 'آماده' },
];

export function OwnerDashboard() {
  const { t, lang } = useLang();
  const {
    session, restaurants, logout, itemsOf, ordersOf, tablesOf,
    addMenuItem, updateMenuItem, deleteMenuItem, setOrderStatus, addTable,
  } = useStore();
  const navigate = useNavigate();

  const [tab, setTab] = useState<'menu' | 'tables' | 'orders' | 'summary'>('menu');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<ItemForm>(blankForm);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [seenCount, setSeenCount] = useState(0);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const myRestaurant =
    session?.role === 'owner' ? restaurants.find((r) => r.id === session.restaurantId) : undefined;

  const rawNotifications = useRoleNotifications(myRestaurant?.id || '', 'owner');

  const orders = myRestaurant ? ordersOf(myRestaurant.id) : [];

  // یکتاسازی اعلان‌ها: برای هر سفارش فقط ۱ اعلان نمایش داده می‌شود
  const uniqueNotifications = useMemo(() => {
    const seen = new Map<string, (typeof rawNotifications)[number]>();
    for (const n of rawNotifications) {
      const key = n.order_id
        ? `ord:${n.order_id}`
        : `${n.title || ''}|${(n.message || '').split('—')[0].trim()}`;
      if (!seen.has(key)) seen.set(key, n);
    }
    return [...seen.values()];
  }, [rawNotifications]);

  const unreadCount = Math.max(0, uniqueNotifications.length - seenCount);

  if (!session || session.role !== 'owner' || !myRestaurant) {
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

  const items = itemsOf(myRestaurant.id);
  const tables = tablesOf(myRestaurant.id);
  const suspended = myRestaurant.status === 'suspended';

  const selectedOrder: Order | undefined = selectedOrderId
    ? orders.find((o) => o.id === selectedOrderId)
    : undefined;

  function toggleAlerts() {
    setAlertsOpen((prev) => {
      const next = !prev;
      if (next) setSeenCount(uniqueNotifications.length);
      return next;
    });
  }

  function openOrderFromNotification(notif: (typeof uniqueNotifications)[number]) {
    const matched =
      (notif.order_id && orders.find((o) => o.id === notif.order_id)) ||
      orders.find((o) => notif.title?.includes(String(o.tableNumber))) ||
      orders[0];

    setAlertsOpen(false);
    setTab('orders');
    if (matched) setSelectedOrderId(matched.id);
  }

  function openAdd() {
    setEditingId(null);
    setForm(blankForm);
    setShowForm(true);
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50);
  }

  function openEdit(item: MenuItem) {
    setEditingId(item.id);
    setForm({
      name: { ...item.name },
      description: { ...item.description },
      price: String(item.price),
      category: { ...item.category },
      imageUrl: item.imageUrl,
      available: item.available,
      station: item.station,
    });
    setShowForm(true);
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50);
  }

  function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((f) => ({ ...f, imageUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  }

  function toggleAvailability(item: MenuItem) {
    updateMenuItem(item.id, { available: !item.available });
  }

  function saveItem(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      restaurantId: myRestaurant!.id,
      name: form.name,
      description: form.description,
      price: Number(form.price) || 0,
      category: form.category,
      imageUrl: form.imageUrl.trim() || DEFAULT_FOOD_IMG,
      available: form.available,
      station: form.station,
    };
    if (editingId) updateMenuItem(editingId, payload);
    else addMenuItem(payload);
    setShowForm(false);
    setEditingId(null);
    setForm(blankForm);
  }

  const todayOrders = orders.filter(
    (o) => new Date(o.createdAt).toDateString() === new Date().toDateString()
  );
  const todayRevenue = todayOrders
    .filter((o) => o.status !== 'cancelled')
    .reduce(
      (sum, o) =>
        sum + (o.lines ?? []).reduce((s, l) => s + (l?.price ?? 0) * (l?.quantity ?? 0), 0),
      0
    );

  const pendingCount = orders.filter((o) => o.status === 'new').length;
  const preparingCount = orders.filter((o) => o.status === 'preparing').length;
  const readyCount = orders.filter((o) => o.status === 'ready').length;

  const topItems = useMemo(() => {
    const counts = new Map<string, { name: Localized; qty: number }>();
    todayOrders.forEach((o) =>
      (o.lines ?? []).forEach((l) => {
        const cur = counts.get(l.itemId) ?? { name: l.name, qty: 0 };
        cur.qty += l.quantity ?? 0;
        counts.set(l.itemId, cur);
      })
    );
    return [...counts.values()].sort((a, b) => b.qty - a.qty).slice(0, 5);
  }, [todayOrders]);

  return (
    <div className="mx-auto max-w-7xl px-4 pt-24 pb-20 sm:px-6">
      {/* Header */}
      <div className="glass-card mb-6 flex flex-wrap items-center gap-4 rounded-3xl p-6 animate-fade-up">
        <img
          src={myRestaurant.logoUrl}
          alt=""
          className="h-14 w-14 rounded-2xl border border-white/15 object-cover"
        />
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-xl font-extrabold sm:text-2xl">{loc(myRestaurant.name, lang)}</h1>
          <p className="truncate text-sm text-cream-300/70">{loc(myRestaurant.slogan, lang)}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={toggleAlerts}
            className="btn-secondary relative !px-3.5 !py-2 text-xs"
            title="اعلان‌های زنده"
          >
            <Bell className="h-4 w-4 text-amber-400" />
            <span className="hidden sm:inline">اعلان‌ها</span>
            {unreadCount > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-400 px-1.5 text-[11px] font-extrabold text-ember-950">
                {unreadCount}
              </span>
            )}
          </button>
          <Link to={`/r/${myRestaurant.slug}`} className="btn-secondary !px-3 !py-2 text-xs">
            <Eye className="h-4 w-4" />
            <span className="hidden sm:inline">{t('dash.visit')}</span>
          </Link>
          <button
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="btn-secondary !px-3 !py-2 text-xs"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">{t('dash.logout')}</span>
          </button>
        </div>
      </div>

      {/* Live notifications drawer (یک اعلان به‌ازای هر سفارش) */}
      {alertsOpen && (
        <div className="glass-card mb-6 rounded-3xl p-5 animate-fade-in">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-amber-300">
              اعلان‌های سفارش‌ها ({uniqueNotifications.length})
            </h2>
            <button type="button" onClick={() => setAlertsOpen(false)} className="btn-ghost !p-1.5">
              <X className="h-4 w-4" />
            </button>
          </div>
          {uniqueNotifications.length === 0 ? (
            <p className="text-xs text-cream-300/60">هنوز اعلان جدیدی ثبت نشده است.</p>
          ) : (
            <div className="space-y-2">
              {uniqueNotifications.slice(0, 15).map((n, idx) => (
                <button
                  key={n.id || `${n.order_id || 'notif'}-${idx}`}
                  type="button"
                  onClick={() => openOrderFromNotification(n)}
                  className="flex w-full items-start justify-between gap-3 rounded-2xl bg-white/[0.04] px-4 py-3 text-start text-xs transition hover:bg-white/[0.09]"
                >
                  <div>
                    <p className="font-bold text-cream-100">{n.title || 'سفارش جدید'}</p>
                    {n.message && <p className="mt-0.5 text-cream-300/75">{n.message}</p>}
                  </div>
                  <span className="chip shrink-0 bg-amber-400/15 text-amber-300">
                    مشاهده و وضعیت
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* مودال جزئیات سفارش پس از کلیک روی اعلان */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
          <div
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setSelectedOrderId(null)}
          />
          <div className="glass-card relative w-full max-w-md rounded-3xl p-6 animate-fade-up">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-amber-300">
                جزئیات سفارش — میز {selectedOrder.tableNumber}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedOrderId(null)}
                className="btn-ghost !p-1.5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-2">
              {(selectedOrder.lines ?? []).map((line, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between rounded-xl bg-white/[0.05] px-3 py-2 text-sm"
                >
                  <span className="font-semibold">
                    {typeof line?.name === 'string' ? line.name : loc(line?.name, lang)} ×{line?.quantity ?? 1}
                  </span>
                  <span className="text-xs text-amber-300">
                    {formatPrice((line?.price ?? 0) * (line?.quantity ?? 1), lang)}
                  </span>
                </div>
              ))}
            </div>

            {(selectedOrder as any).note && (
              <p className="mt-3 rounded-xl bg-amber-400/10 px-3 py-2 text-xs text-amber-200">
                یادداشت: {(selectedOrder as any).note}
              </p>
            )}

            <p className="mt-4 text-xs font-bold text-cream-200">تغییر وضعیت سفارش:</p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {ORDER_STATUS_BUTTONS.map((st) => {
                const active = selectedOrder.status === st.value;
                return (
                  <button
                    key={st.value}
                    type="button"
                    onClick={() => setOrderStatus(selectedOrder.id, st.value)}
                    className={`rounded-xl border px-2 py-2.5 text-xs font-extrabold transition ${
                      active
                        ? 'border-amber-400 bg-amber-400 text-ember-950'
                        : 'border-white/15 bg-white/[0.05] text-cream-100 hover:bg-white/[0.12]'
                    }`}
                  >
                    {st.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {suspended && (
        <div className="mb-6 flex items-center gap-3 rounded-2xl border border-red-400/30 bg-red-500/10 px-5 py-4 text-sm text-red-200 animate-fade-in">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          {t('dash.suspendedBanner')}
        </div>
      )}

      {/* Tabs */}
      <div className="scrollbar-thin mb-6 flex gap-2 overflow-x-auto pb-1">
        {(
          [
            ['menu', UtensilsCrossed, t('dash.tabs.menu')],
            ['tables', QrCode, t('dash.tabs.tables')],
            [
              'orders',
              LayoutDashboard,
              t('dash.tabs.orders') + (pendingCount > 0 ? ` (${pendingCount})` : ''),
            ],
            ['summary', BarChart3, t('dash.tabs.summary')],
          ] as const
        ).map(([key, Icon, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex shrink-0 items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition-all duration-200 ${
              tab === key
                ? 'border-amber-400/50 bg-amber-400/15 text-amber-300 shadow-lg shadow-amber-900/30'
                : 'border-white/10 bg-white/5 text-cream-200 hover:bg-white/10'
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      {/* ── Menu management ──────────────────────────────── */}
      {tab === 'menu' && (
        <div>
          <div className="mb-5 flex items-center justify-between">
            <h2 className="section-title">{t('dash.tabs.menu')}</h2>
            <button onClick={openAdd} className="btn-primary">
              <Plus className="h-4 w-4" />
              {t('menu.addItem')}
            </button>
          </div>

          {showForm && (
            <form
              ref={formRef}
              onSubmit={saveItem}
              className="glass-card mb-6 space-y-4 rounded-3xl p-6 animate-fade-up"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-amber-300">
                  {editingId ? t('menu.editItem') : t('menu.addItem')}
                </h3>
                <button type="button" onClick={() => setShowForm(false)} className="btn-ghost">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                {(['da', 'ps', 'en'] as const).map((l) => (
                  <div key={l}>
                    <label className="field-label">
                      {t(`menu.name${l === 'da' ? 'Da' : l === 'ps' ? 'Ps' : 'En'}`)}
                    </label>
                    <input
                      className="field-input"
                      dir={l === 'en' ? 'ltr' : 'rtl'}
                      value={form.name[l]}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, name: { ...f.name, [l]: e.target.value } }))
                      }
                    />
                  </div>
                ))}
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                {(['da', 'ps', 'en'] as const).map((l) => (
                  <div key={l}>
                    <label className="field-label">
                      {t(`menu.desc${l === 'da' ? 'Da' : l === 'ps' ? 'Ps' : 'En'}`)}
                    </label>
                    <input
                      className="field-input"
                      dir={l === 'en' ? 'ltr' : 'rtl'}
                      value={form.description[l]}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          description: { ...f.description, [l]: e.target.value },
                        }))
                      }
                    />
                  </div>
                ))}
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                {(['da', 'ps', 'en'] as const).map((l) => (
                  <div key={l}>
                    <label className="field-label">
                      {t(`menu.category${l === 'da' ? 'Da' : l === 'ps' ? 'Ps' : 'En'}`)}
                    </label>
                    <input
                      className="field-input"
                      dir={l === 'en' ? 'ltr' : 'rtl'}
                      value={form.category[l]}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          category: { ...f.category, [l]: e.target.value },
                        }))
                      }
                    />
                  </div>
                ))}
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="field-label">{t('menu.price')}</label>
                  <input
                    className="field-input"
                    dir="ltr"
                    type="number"
                    min="0"
                    value={form.price}
                    onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="field-label">{t('menu.station')}</label>
                  <select
                    className="field-input"
                    value={form.station}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, station: e.target.value as Station }))
                    }
                  >
                    <option value="kitchen">{t('menu.stationKitchen')}</option>
                    <option value="canteen">{t('menu.stationCanteen')}</option>
                  </select>
                </div>
                <div>
                  <label className="field-label">{t('menu.imageUrl')}</label>
                  <input
                    className="field-input"
                    dir="ltr"
                    value={form.imageUrl}
                    placeholder="https://…"
                    onChange={(e) => setForm((f) => ({ ...f, imageUrl: e.target.value }))}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageUpload}
                />
                <img
                  src={form.imageUrl || DEFAULT_FOOD_IMG}
                  alt="پیش‌نمایش"
                  className="h-20 w-24 rounded-xl border border-white/15 object-cover"
                />
                <div className="flex flex-1 flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="btn-secondary text-xs"
                  >
                    <Upload className="h-4 w-4 text-amber-400" />
                    آپلود عکس از کامپیوتر / گوشی
                  </button>
                  {form.imageUrl && (
                    <button
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, imageUrl: '' }))}
                      className="btn-ghost text-xs text-red-300"
                    >
                      حذف عکس
                    </button>
                  )}
                </div>
              </div>

              <label className="flex w-fit cursor-pointer items-center gap-2 text-sm font-semibold">
                <input
                  type="checkbox"
                  checked={form.available}
                  className="h-4 w-4 accent-amber-400"
                  onChange={(e) => setForm((f) => ({ ...f, available: e.target.checked }))}
                />
                {t('menu.available')}
              </label>

              <div className="flex gap-3">
                <button type="submit" className="btn-primary">{t('menu.save')}</button>
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">
                  {t('menu.cancel')}
                </button>
              </div>
            </form>
          )}

          {items.length === 0 ? (
            <div className="glass-card rounded-3xl px-6 py-14 text-center">
              <UtensilsCrossed className="mx-auto mb-3 h-10 w-10 text-cream-300/30" />
              <p className="text-cream-300/70">{t('menu.empty')}</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => (
                <div
                  key={item.id}
                  className={`glass-card glass-card-hover overflow-hidden rounded-2xl ${
                    !item.available ? 'opacity-75' : ''
                  }`}
                >
                  <div className="relative h-36">
                    <img
                      src={item.imageUrl || DEFAULT_FOOD_IMG}
                      alt=""
                      loading="lazy"
                      className={`h-full w-full object-cover ${!item.available ? 'grayscale' : ''}`}
                    />
                    <span
                      className={`chip absolute top-3 end-3 ${
                        item.station === 'kitchen'
                          ? 'bg-sky-500/90 text-white'
                          : 'bg-violet-500/90 text-white'
                      }`}
                    >
                      {item.station === 'kitchen'
                        ? t('menu.stationKitchen')
                        : t('menu.stationCanteen')}
                    </span>
                    {!item.available && (
                      <span className="chip absolute top-3 start-3 bg-red-600/95 text-white">
                        تمام شده / قفل
                      </span>
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="truncate font-bold">{loc(item.name, lang)}</h3>
                    <p className="mt-0.5 line-clamp-1 text-xs text-cream-300/70">
                      {loc(item.category, lang)}
                    </p>
                    <p className="mt-2 font-extrabold text-amber-400">
                      {formatPrice(item.price, lang)} AFN
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => toggleAvailability(item)}
                        className={`flex-1 rounded-xl border px-2.5 py-1.5 text-xs font-bold transition-colors ${
                          item.available
                            ? 'border-red-400/30 bg-red-500/10 text-red-200 hover:bg-red-500/20'
                            : 'border-emerald-400/30 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                        }`}
                      >
                        {item.available ? (
                          <span className="flex items-center justify-center gap-1">
                            <Lock className="h-3.5 w-3.5" />
                            تمام شد / قفل
                          </span>
                        ) : (
                          <span className="flex items-center justify-center gap-1">
                            <Unlock className="h-3.5 w-3.5" />
                            باز کردن
                          </span>
                        )}
                      </button>
                      <button
                        onClick={() => openEdit(item)}
                        className="btn-secondary !px-3 !py-1.5 text-xs"
                        title={t('menu.edit')}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => deleteMenuItem(item.id)}
                        className="btn-danger"
                        title="حذف"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Tables & QR ──────────────────────────────────── */}
      {tab === 'tables' && (
        <QRPanel
          restaurant={myRestaurant}
          tables={tables}
          onAdd={(seats) => {
            const maxNumber = tables.reduce((m, tb) => Math.max(m, tb.number), 0);
            addTable({ restaurantId: myRestaurant.id, number: maxNumber + 1, seats });
          }}
        />
      )}

      {/* ── Live orders ──────────────────────────────────── */}
      {tab === 'orders' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <span className="chip bg-sky-500/15 text-sky-300">
              در انتظار: {pendingCount}
            </span>
            <span className="chip bg-amber-500/15 text-amber-300">
              در حال آماده‌سازی: {preparingCount}
            </span>
            <span className="chip bg-emerald-500/15 text-emerald-300">
              <CheckCircle2 className="me-1 h-3.5 w-3.5" />
              آماده / تمام شده: {readyCount}
            </span>
          </div>
          <LiveOrders
            orders={orders}
            onStatusChange={setOrderStatus}
            onAdvance={(o) => {
              const next =
                o.status === 'new'
                  ? 'preparing'
                  : o.status === 'preparing'
                    ? 'ready'
                    : 'delivered';
              setOrderStatus(o.id, next);
            }}
          />
        </div>
      )}

      {/* ── Daily summary ────────────────────────────────── */}
      {tab === 'summary' && (
        <div className="animate-fade-up">
          <div className="mb-6 grid gap-4 sm:grid-cols-3">
            <div className="glass-card rounded-3xl p-6 text-center">
              <BarChart3 className="mx-auto mb-2 h-6 w-6 text-amber-400" />
              <p className="text-3xl font-extrabold">{todayOrders.length}</p>
              <p className="mt-1 text-xs text-cream-300/70">{t('orders.todayCount')}</p>
            </div>
            <div className="glass-card rounded-3xl p-6 text-center">
              <p className="text-3xl font-extrabold text-amber-400">
                {formatPrice(todayRevenue, lang)}
              </p>
              <p className="mt-1 text-xs text-cream-300/70">{t('orders.todayRevenue')} (AFN)</p>
            </div>
            <div className="glass-card rounded-3xl p-6 text-center">
              <p className="text-3xl font-extrabold">{tables.length}</p>
              <p className="mt-1 text-xs text-cream-300/70">{t('hero.stats.tables')}</p>
            </div>
          </div>

          <div className="glass-card rounded-3xl p-6">
            <h3 className="mb-4 font-bold">{t('summary.topItems')}</h3>
            {topItems.length === 0 ? (
              <p className="py-8 text-center text-sm text-cream-300/60">{t('summary.empty')}</p>
            ) : (
              <div className="space-y-3">
                {topItems.map((it, i) => (
                  <div key={i} className="flex items-center gap-4">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-400/15 text-xs font-extrabold text-amber-300">
                      {i + 1}
                    </span>
                    <span className="flex-1 truncate text-sm font-semibold">
                      {loc(it.name, lang)}
                    </span>
                    <span className="chip bg-amber-400/10 text-amber-300">{it.qty} ×</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
