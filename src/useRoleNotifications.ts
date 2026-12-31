import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

export type StaffRole = 'owner' | 'manager' | 'kitchen' | 'canteen' | 'waiter' | 'cashier';

export function useRoleNotifications(restaurantId: string, role: StaffRole) {
  const [items, setItems] = useState<any[]>([]);

  const playAlertSound = () => {
    try {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = 880;
      osc.connect(ctx.destination);
      osc.start();
      setTimeout(() => {
        osc.stop();
        ctx.close();
      }, 250);
    } catch {
      // اگر مرورگر صدای خودکار را بلاک کرد، خطا ندهد
    }
  };

  useEffect(() => {
    if (!restaurantId) return;

    const channel = supabase
      .channel(`notif-${restaurantId}-${role}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `restaurant_id=eq.${restaurantId}`,
        },
        (payload) => {
          const row = payload.new as any;
          const matchesRole =
            row.target_role === 'all' ||
            row.target_role === role ||
            role === 'owner' ||
            role === 'manager';

          if (matchesRole) {
            setItems((prev) => [row, ...prev]);
            playAlertSound();
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [restaurantId, role]);

  return items;
}
