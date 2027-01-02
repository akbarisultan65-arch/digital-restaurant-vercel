import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { MenuItem, Order, OrderStatus, Restaurant, Session, Table } from '../types';
import { seedOrders, seedRestaurants, seedTables } from '../data/seed';
import { supabase } from '../useRoleNotifications';

const KEY_RESTAURANTS = 'dr.restaurants';
const KEY_TABLES = 'dr.tables';
const KEY_ORDERS = 'dr.orders';
const KEY_SESSION = 'dr.session';

type OrderWithNote = Order & { note?: string };

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function loadOrders(): OrderWithNote[] {
  const orders = load<OrderWithNote[]>(KEY_ORDERS, seedOrders as OrderWithNote[]);
  if (!Array.isArray(orders)) return seedOrders as OrderWithNote[];
  return orders.map((o) => ({ ...o, lines: Array.isArray(o?.lines) ? o.lines : [] }));
}

function save<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // اگر حجم localStorage پر شد، خطا ندهد
  }
}

export function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

interface RestaurantRow {
  id: string;
  name: string | null;
  slug: string;
  default_lang?: string | null;
  is_active?: boolean | null;
  created_at?: string | null;
}

function mapRowToRestaurant(row: RestaurantRow, existing?: Restaurant): Restaurant {
  const title = row.name || row.slug;
  return {
    id: row.id,
    slug: row.slug,
    name: existing?.name ?? { da: title, ps: title, en: title },
    slogan: existing?.slogan ?? { da: '', ps: '', en: '' },
    logoUrl:
      existing?.logoUrl ??
      'https://images.pexels.com/photos/32965430/pexels-photo-32965430.jpeg?auto=compress&cs=tinysrgb&w=640',
    phone: existing?.phone ?? '',
    address: existing?.address ?? { da: '', ps: '', en: '' },
    ownerEmail: existing?.ownerEmail ?? '',
    ownerPassword: existing?.ownerPassword ?? '',
    rating: existing?.rating ?? 4.5,
    status: row.is_active === false ? 'suspended' : 'active',
    subscriptionActive: row.is_active !== false,
    createdAt: row.created_at ?? existing?.createdAt ?? new Date().toISOString(),
  };
}

interface MenuItemRow {
  id: string;
  restaurant_id: string;
  station: string | null;
  name_fa: string | null;
  name_ps: string | null;
  name_en: string | null;
  price: number | string | null;
  is_available: boolean | null;
  created_at?: string;
}

function mapRowToMenuItem(row: MenuItemRow): MenuItem {
  const station = row.station === 'canteen' ? 'canteen' : 'kitchen';
  return {
    id: row.id,
    restaurantId: row.restaurant_id,
    name: {
      da: row.name_fa ?? '',
      ps: row.name_ps ?? row.name_fa ?? '',
      en: row.name_en ?? row.name_fa ?? '',
    },
    description: { da: '', ps: '', en: '' },
    price: Number(row.price) || 0,
    category: { da: '', ps: '', en: '' },
    imageUrl: '',
    available: row.is_available ?? true,
    station,
  };
}

function statusLabelFa(status: OrderStatus): string {
  if (status === 'new') return 'در انتظار';
  if (status === 'preparing') return 'در حال آماده‌سازی';
  if (status === 'ready') return 'آماده';
  if (status === 'delivered') return 'تحویل‌شده';
  return String(status);
}

interface StoreValue {
  restaurants: Restaurant[];
  menuItems: MenuItem[];
  tables: Table[];
  orders: OrderWithNote[];
  session: Session;
  addRestaurant: (
    r: Omit<Restaurant, 'id' | 'rating' | 'status' | 'subscriptionActive' | 'createdAt'>
  ) => Promise<Restaurant>;
  updateRestaurant: (id: string, patch: Partial<Restaurant>) => void;
  setRestaurantStatus: (id: string, active: boolean) => void;
  refreshRestaurants: () => Promise<void>;
  addMenuItem: (item: Omit<MenuItem, 'id'>) => Promise<void>;
  updateMenuItem: (id: string, patch: Partial<MenuItem>) => Promise<void>;
  deleteMenuItem: (id: string) => Promise<void>;
  refreshMenuItems: () => Promise<void>;
  refreshOrders: () => Promise<void>;
  addTable: (table: Omit<Table, 'id'>) => void;
  deleteTable: (id: string) => void;
  placeOrder: (order: Omit<OrderWithNote, 'id' | 'createdAt' | 'status'>) => OrderWithNote;
  setOrderStatus: (id: string, status: OrderStatus) => void;
  login: (email: string, password: string) => 'ok' | 'invalid' | 'suspended';
  loginSuper: (email: string, password: string) => 'ok' | 'invalid';
  logout: () => void;
  restaurantBySlug: (slug: string) => Restaurant | undefined;
  itemsOf: (restaurantId: string) => MenuItem[];
  ordersOf: (restaurantId: string) => OrderWithNote[];
  tablesOf: (restaurantId: string) => Table[];
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [restaurants, setRestaurants] = useState<Restaurant[]>(() =>
    load(KEY_RESTAURANTS, seedRestaurants)
  );
  const [remoteIdBySlug, setRemoteIdBySlug] = useState<Record<string, string>>({});
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [tables, setTables] = useState<Table[]>(() => load(KEY_TABLES, seedTables));
  const [orders, setOrders] = useState<OrderWithNote[]>(() => loadOrders());
  const [session, setSession] = useState<Session>(() => load<Session>(KEY_SESSION, null));

  useEffect(() => save(KEY_RESTAURANTS, restaurants), [restaurants]);
  useEffect(() => save(KEY_TABLES, tables), [tables]);
  useEffect(() => save(KEY_ORDERS, orders), [orders]);
  useEffect(() => save(KEY_SESSION, session), [session]);

  const ownerRestaurantId = session?.role === 'owner' ? session.restaurantId : '';

  const refreshRestaurants = useCallback(async () => {
    const { data, error } = await supabase
      .from('restaurants')
      .select('id, name, slug, default_lang, is_active, created_at')
      .order('created_at', { ascending: false });

    if (error || !data) {
      if (error) console.error('خطا در خواندن restaurants از Supabase:', error.message);
      return;
    }

    const rows = data as RestaurantRow[];
    const map: Record<string, string> = {};
    for (const r of rows) {
      if (r.id && r.slug) map[r.slug] = r.id;
    }
    setRemoteIdBySlug(map);

    setRestaurants((prev) => {
      const bySlug = new Map<string, Restaurant>();
      for (const item of prev) bySlug.set(item.slug, item);

      const remoteMapped = rows.map((row) => mapRowToRestaurant(row, bySlug.get(row.slug)));
      const remoteSlugs = new Set(remoteMapped.map((r) => r.slug));

      const extras = prev.filter((r) => !remoteSlugs.has(r.slug) && !UUID_REGEX.test(r.id));
      return [...remoteMapped, ...extras];
    });
  }, []);

  const resolveRestaurantUuid = useCallback(
    async (localRestaurantId: string): Promise<string | null> => {
      if (!localRestaurantId) return null;
      if (UUID_REGEX.test(localRestaurantId)) return localRestaurantId;

      const localRest = restaurants.find(
        (r) => r.id === localRestaurantId || r.slug === localRestaurantId
      );
      if (!localRest?.slug) return null;

      if (remoteIdBySlug[localRest.slug]) {
        return remoteIdBySlug[localRest.slug];
      }

      const { data: bySlug } = await supabase
        .from('restaurants')
        .select('id, slug')
        .eq('slug', localRest.slug)
        .limit(1)
        .maybeSingle();

      if (bySlug?.id) {
        setRemoteIdBySlug((prev) => ({ ...prev, [localRest.slug]: bySlug.id }));
        return bySlug.id;
      }

      const { data: created, error: insertError } = await supabase
        .from('restaurants')
        .insert({
          name: localRest.name?.da || localRest.name?.en || localRest.slug,
          slug: localRest.slug,
          default_lang: 'fa',
          is_active: true,
        })
        .select('id, slug')
        .single();

      if (insertError) {
        console.error('خطا در ساخت خودکار رستوران در Supabase:', insertError.message);
        alert(`خطا در ثبت رستوران در Supabase: ${insertError.message}`);
        return null;
      }

      if (created?.id) {
        setRemoteIdBySlug((prev) => ({ ...prev, [localRest.slug]: created.id }));
        return created.id;
      }

      return null;
    },
    [restaurants, remoteIdBySlug]
  );

  const refreshMenuItems = useCallback(async () => {
    const { data, error } = await supabase
      .from('menu_items')
      .select('id, restaurant_id, station, name_fa, name_ps, name_en, price, is_available, created_at')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('خطا در خواندن menu_items از Supabase:', error.message);
      return;
    }

    const cleaned = (data ?? []).filter((row: any) => {
      const name = String(row?.name_fa ?? row?.name_en ?? row?.name_ps ?? '').trim();
      return name !== '' && name.toUpperCase() !== 'EMPTY';
    });

    setMenuItems(cleaned.map((row) => mapRowToMenuItem(row as MenuItemRow)));
  }, []);

  const refreshOrders = useCallback(async () => {
    const { data, error } = await supabase
      .from('orders')
      .select('id, restaurant_id, table_number, status, items, total_amount, created_at')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('خطا در خواندن orders از Supabase:', error.message);
      return;
    }

    setOrders((prev) => {
      const prevNoteById = new Map<string, string>();
      for (const o of prev) {
        if (o.note) prevNoteById.set(o.id, o.note);
      }

      return (data ?? []).map((row: any) => {
        const id = String(row.id);
        const itemsArr = Array.isArray(row.items) ? row.items : [];
        const noteFromRow =
          typeof row?.note === 'string'
            ? row.note
            : typeof (itemsArr as any)?.note === 'string'
              ? (itemsArr as any).note
              : prevNoteById.get(id);

        return {
          id,
          restaurantId: String(row.restaurant_id),
          tableNumber: Number(row.table_number) || 0,
          status: (row.status as OrderStatus) || 'new',
          lines: itemsArr,
          total: Number(row.total_amount) || 0,
          createdAt: row.created_at ?? new Date().toISOString(),
          ...(noteFromRow ? { note: noteFromRow } : {}),
        };
      });
    });
  }, []);

  useEffect(() => {
    void (async () => {
      await refreshRestaurants();
      await refreshMenuItems();
      await refreshOrders();
    })();
  }, [refreshRestaurants, refreshMenuItems, refreshOrders]);

  useEffect(() => {
    const channel = supabase
      .channel('orders-realtime-sync')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders' },
        () => {
          void refreshOrders();
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [refreshOrders]);

  const addRestaurant: StoreValue['addRestaurant'] = useCallback(async (r) => {
    const displayName = r.name?.da || r.name?.en || r.name?.ps || r.slug;

    const { data, error } = await supabase
      .from('restaurants')
      .insert({
        name: displayName,
        slug: r.slug,
        default_lang: 'fa',
        is_active: true,
      })
      .select('id, name, slug, default_lang, is_active, created_at')
      .single();

    if (error) {
      console.error('خطا در ثبت رستوران در Supabase:', error.message);
      alert(`خطا در ثبت رستوران در دیتابیس: ${error.message}`);
    }

    const restaurant: Restaurant = data
      ? {
          ...mapRowToRestaurant(data as RestaurantRow),
          name: r.name,
          slogan: r.slogan,
          logoUrl: r.logoUrl,
          phone: r.phone,
          address: r.address,
          ownerEmail: r.ownerEmail,
          ownerPassword: r.ownerPassword,
        }
      : {
          ...r,
          id: uid('rest'),
          rating: 4.5,
          status: 'active',
          subscriptionActive: true,
          createdAt: new Date().toISOString(),
        };

    setRestaurants((prev) => [restaurant, ...prev.filter((item) => item.slug !== restaurant.slug)]);
    if (data?.id) {
      setRemoteIdBySlug((prev) => ({ ...prev, [r.slug]: data.id }));
    }
    return restaurant;
  }, []);

  const updateRestaurant: StoreValue['updateRestaurant'] = useCallback((id, patch) => {
    setRestaurants((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));

    if (UUID_REGEX.test(id) && patch.name) {
      const displayName = patch.name.da || patch.name.en || patch.name.ps;
      if (displayName) {
        void supabase.from('restaurants').update({ name: displayName }).eq('id', id);
      }
    }
  }, []);

  const setRestaurantStatus: StoreValue['setRestaurantStatus'] = useCallback((id, active) => {
    setRestaurants((prev) =>
      prev.map((r) =>
        r.id === id
          ? { ...r, status: active ? 'active' : 'suspended', subscriptionActive: active }
          : r
      )
    );

    if (UUID_REGEX.test(id)) {
      void supabase.from('restaurants').update({ is_active: active }).eq('id', id);
    }
  }, []);

  const addMenuItem: StoreValue['addMenuItem'] = useCallback(
    async (item) => {
      const targetRestaurantId = await resolveRestaurantUuid(item.restaurantId);
      if (!targetRestaurantId) {
        alert('رستوران معتبری در جدول restaurants پیدا نشد.');
        return;
      }

      const payload = {
        restaurant_id: targetRestaurantId,
        station: item.station,
        name_fa: item.name.da || item.name.en || item.name.ps || '',
        name_ps: item.name.ps || item.name.da || '',
        name_en: item.name.en || item.name.da || '',
        price: Number(item.price) || 0,
        is_available: item.available,
      };

      const { data, error } = await supabase
        .from('menu_items')
        .insert(payload)
        .select('id, restaurant_id, station, name_fa, name_ps, name_en, price, is_available, created_at')
        .single();

      if (error) {
        console.error('خطا در ذخیره غذا در Supabase:', error);
        alert(`خطا در ذخیره منو: ${error.message}`);
        return;
      }

      if (data) {
        const mapped = mapRowToMenuItem(data as MenuItemRow);
        setMenuItems((prev) => [mapped, ...prev]);
      }
    },
    [resolveRestaurantUuid]
  );

  const updateMenuItem: StoreValue['updateMenuItem'] = useCallback(async (id, patch) => {
    const updatePayload: Record<string, unknown> = {};
    if (patch.station !== undefined) updatePayload.station = patch.station;
    if (patch.price !== undefined) updatePayload.price = Number(patch.price) || 0;
    if (patch.available !== undefined) updatePayload.is_available = patch.available;
    if (patch.name) {
      updatePayload.name_fa = patch.name.da ?? '';
      updatePayload.name_ps = patch.name.ps ?? '';
      updatePayload.name_en = patch.name.en ?? '';
    }

    const { data, error } = await supabase
      .from('menu_items')
      .update(updatePayload)
      .eq('id', id)
      .select('id, restaurant_id, station, name_fa, name_ps, name_en, price, is_available, created_at')
      .single();

    if (error) {
      console.error('خطا در ویرایش غذا در Supabase:', error.message);
      return;
    }

    if (data) {
      const mapped = mapRowToMenuItem(data as MenuItemRow);
      setMenuItems((prev) => prev.map((m) => (m.id === id ? { ...m, ...mapped } : m)));
    }
  }, []);

  const deleteMenuItem: StoreValue['deleteMenuItem'] = useCallback(async (id) => {
    const { error } = await supabase.from('menu_items').delete().eq('id', id);
    if (error) {
      console.error('خطا در حذف غذا از Supabase:', error.message);
      return;
    }
    setMenuItems((prev) => prev.filter((m) => m.id !== id));
  }, []);

  const addTable: StoreValue['addTable'] = useCallback((table) => {
    setTables((prev) => [...prev, { ...table, id: uid('tbl') }]);
  }, []);

  const deleteTable: StoreValue['deleteTable'] = useCallback((id) => {
    setTables((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const placeOrder: StoreValue['placeOrder'] = useCallback(
    (order) => {
      const cleanNote = String(order.note ?? '').trim();
      const full: OrderWithNote = {
        ...order,
        id: uid('ord'),
        status: 'new',
        createdAt: new Date().toISOString(),
        ...(cleanNote ? { note: cleanNote } : {}),
      };
      setOrders((prev) => [full, ...prev]);

      void (async () => {
        const targetRestaurantId = await resolveRestaurantUuid(order.restaurantId);
        if (!targetRestaurantId) {
          console.error('رستوران معتبری در جدول restaurants برای ثبت سفارش پیدا نشد.');
          return;
        }

        const totalAmount =
          Number((order as any).total) ||
          (Array.isArray(order.lines)
            ? order.lines.reduce(
                (sum: number, line: any) =>
                  sum + (Number(line?.price) || 0) * (Number(line?.qty ?? line?.quantity ?? 1) || 1),
                0
              )
            : 0);

        const tableLabel = String((order as any).tableNumber ?? (order as any).tableId ?? '0');

        const { data: insertedOrder, error: orderError } = await supabase
          .from('orders')
          .insert({
            restaurant_id: targetRestaurantId,
            table_number: tableLabel,
            status: 'new',
            items: order.lines ?? [],
            total_amount: totalAmount,
          })
          .select('id, created_at')
          .single();

        if (orderError) {
          console.error('خطا در ثبت سفارش در Supabase:', orderError.message);
          return;
        }

        const dbOrderId = insertedOrder?.id ?? null;
        if (dbOrderId && cleanNote) {
          setOrders((prev) =>
            prev.map((o) => (o.id === full.id ? { ...o, id: String(dbOrderId), note: cleanNote } : o))
          );
        }

        const roles = ['kitchen', 'canteen', 'waiter', 'cashier'];
        const baseTitle = tableLabel === '0' ? 'سفارش جدید آنلاین' : `سفارش جدید - میز ${tableLabel}`;
        const noteSuffix = cleanNote ? ` | یادداشت: ${cleanNote}` : '';

        const notifRows = roles.map((role) => ({
          restaurant_id: targetRestaurantId,
          order_id: dbOrderId,
          target_role: role,
          title: baseTitle,
          message: `سفارش جدید به مبلغ ${totalAmount} ثبت شد.${noteSuffix}`,
          is_read: false,
        }));

        const { error: notifError } = await supabase.from('notifications').insert(notifRows);
        if (notifError) {
          console.error('خطا در ثبت اعلان در Supabase:', notifError.message);
        } else {
          await refreshOrders();
        }
      })();

      return full;
    },
    [refreshOrders, resolveRestaurantUuid]
  );

  const setOrderStatus: StoreValue['setOrderStatus'] = useCallback(
    (id, status) => {
      const existingOrder = orders.find((o) => o.id === id);

      setOrders((prev) =>
        prev.map((o) =>
          o.id === id
            ? {
                ...o,
                status,
                deliveredAt: status === 'delivered' ? new Date().toISOString() : o.deliveredAt,
              }
            : o
        )
      );

      void (async () => {
        if (UUID_REGEX.test(id)) {
          const { error } = await supabase.from('orders').update({ status }).eq('id', id);
          if (error) {
            console.error('خطا در بروزرسانی وضعیت سفارش:', error.message);
            return;
          }
        }

        const restaurantRef = existingOrder?.restaurantId || ownerRestaurantId;
        const targetRestaurantId = await resolveRestaurantUuid(restaurantRef);
        if (targetRestaurantId) {
          const tableText = existingOrder?.tableNumber ? `میز ${existingOrder.tableNumber}` : 'سفارش شما';
          const statusFa = statusLabelFa(status);
          const noteText = existingOrder?.note ? ` | یادداشت: ${existingOrder.note}` : '';

          await supabase.from('notifications').insert([
            {
              restaurant_id: targetRestaurantId,
              order_id: UUID_REGEX.test(id) ? id : null,
              target_role: 'cashier',
              title: `تغییر وضعیت - ${tableText}`,
              message: `وضعیت سفارش به «${statusFa}» تغییر کرد.${noteText}`,
              is_read: false,
            },
            {
              restaurant_id: targetRestaurantId,
              order_id: UUID_REGEX.test(id) ? id : null,
              target_role: 'customer',
              title: `${tableText}: ${statusFa}`,
              message: `سفارش شما در وضعیت «${statusFa}» قرار گرفت.`,
              is_read: false,
            },
          ]);
        }

        await refreshOrders();
      })();
    },
    [orders, resolveRestaurantUuid, ownerRestaurantId, refreshOrders]
  );

  const login: StoreValue['login'] = useCallback(
    (email, password) => {
      const found = restaurants.find(
        (r) =>
          r.ownerEmail.toLowerCase() === email.trim().toLowerCase() &&
          r.ownerPassword === password
      );
      if (!found) return 'invalid';
      if (found.status === 'suspended') return 'suspended';
      setSession({ role: 'owner', restaurantId: found.id, email: found.ownerEmail });
      return 'ok';
    },
    [restaurants]
  );

  const loginSuper: StoreValue['loginSuper'] = useCallback((email, password) => {
    if (email.trim().toLowerCase() === 'admin@digitalr.af' && password === 'admin123') {
      setSession({ role: 'super-admin', email: 'admin@digitalr.af' });
      return 'ok';
    }
    return 'invalid';
  }, []);

  const logout = useCallback(() => setSession(null), []);

  const restaurantBySlug = useCallback(
    (slug: string) => restaurants.find((r) => r.slug === slug),
    [restaurants]
  );

  const buildMatchingIds = useCallback(
    (rid: string): Set<string> => {
      const matchingIds = new Set<string>([rid]);
      const rest = restaurants.find((r) => r.id === rid || r.slug === rid);
      if (rest) {
        matchingIds.add(rest.id);
        matchingIds.add(rest.slug);
        const remoteId = remoteIdBySlug[rest.slug];
        if (remoteId) matchingIds.add(remoteId);
      }
      if (remoteIdBySlug[rid]) {
        matchingIds.add(remoteIdBySlug[rid]);
      }
      for (const [slug, uuid] of Object.entries(remoteIdBySlug)) {
        if (uuid === rid) {
          matchingIds.add(slug);
          const matchingRest = restaurants.find((r) => r.slug === slug);
          if (matchingRest) matchingIds.add(matchingRest.id);
        }
      }
      return matchingIds;
    },
    [restaurants, remoteIdBySlug]
  );

  const itemsOf = useCallback(
    (rid: string) => {
      const matchingIds = buildMatchingIds(rid);
      return menuItems.filter((m) => matchingIds.has(m.restaurantId));
    },
    [menuItems, buildMatchingIds]
  );

  const ordersOf = useCallback(
    (rid: string) => {
      const matchingIds = buildMatchingIds(rid);
      return orders.filter((o) => matchingIds.has(o.restaurantId));
    },
    [orders, buildMatchingIds]
  );

  const tablesOf = useCallback(
    (rid: string) => {
      const matchingIds = buildMatchingIds(rid);
      return tables.filter((t) => matchingIds.has(t.restaurantId));
    },
    [tables, buildMatchingIds]
  );

  const value = useMemo<StoreValue>(
    () => ({
      restaurants,
      menuItems,
      tables,
      orders,
      session,
      addRestaurant,
      updateRestaurant,
      setRestaurantStatus,
      refreshRestaurants,
      addMenuItem,
      updateMenuItem,
      deleteMenuItem,
      refreshMenuItems,
      refreshOrders,
      addTable,
      deleteTable,
      placeOrder,
      setOrderStatus,
      login,
      loginSuper,
      logout,
      restaurantBySlug,
      itemsOf,
      ordersOf,
      tablesOf,
    }),
    [
      restaurants,
      menuItems,
      tables,
      orders,
      session,
      addRestaurant,
      updateRestaurant,
      setRestaurantStatus,
      refreshRestaurants,
      addMenuItem,
      updateMenuItem,
      deleteMenuItem,
      refreshMenuItems,
      refreshOrders,
      addTable,
      deleteTable,
      placeOrder,
      setOrderStatus,
      login,
      loginSuper,
      logout,
      restaurantBySlug,
      itemsOf,
      ordersOf,
      tablesOf,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
