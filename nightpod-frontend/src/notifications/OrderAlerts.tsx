import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect } from 'react';
import { AppState } from 'react-native';
import { POLL_INTERVAL_MS } from '@/constants';
import { useAuth } from '@/context/AuthContext';
import { usePreferences } from '@/context/PreferencesContext';
import { shortId } from '@/lib/format';
import { STATUS_LABEL } from '@/lib/orderRules';
import * as orderService from '@/services/order.service';
import type { OrderStatus } from '@/types';
import { diffOrders } from './diff';
import { notifyLocal } from './index';

const seenKey = (userId: string) => `nightpod.alerts.seen.v1.${userId}`;


/**
 * While the app is open, quietly re-checks orders and raises a local notification when something changes:
 * a parent hears about status changes, an admin hears about new requests.
 * Does nothing unless the user switched alerts on (which is when the OS permission is requested).
 */
export function OrderAlerts() {
  const { user } = useAuth();
  const { alertsEnabled } = usePreferences();
  const userId = user?.id;
  const role = user?.role;

  useEffect(() => {
    if (!alertsEnabled || !userId || (role !== 'parent' && role !== 'admin')) return;
    let stopped = false;

    const check = async () => {
      if (stopped || AppState.currentState !== 'active') return;
      try {
        const orders = role === 'admin' ? await orderService.allOrders('PENDING') : await orderService.myOrders();
        const raw = await AsyncStorage.getItem(seenKey(userId));
        const previous = raw ? (JSON.parse(raw) as Record<string, OrderStatus>) : null;
        const { changed, added, next } = diffOrders(previous, orders);
        await AsyncStorage.setItem(seenKey(userId), JSON.stringify(next));
        if (role === 'parent') {
          for (const c of changed) {
            await notifyLocal('Order update', `Request #${shortId(c.id)} is now: ${STATUS_LABEL[c.status]}`, { orderId: c.id, role: 'parent' });
          }
        } else {
          for (const id of added) {
            await notifyLocal('New request', `Request #${shortId(id)} is waiting for stock confirmation`, { orderId: id, role: 'admin' });
          }
        }
      } catch {
        // Alerts are best effort: a failed check just waits for the next one.
      }
    };

    void check();
    const timer = setInterval(() => void check(), POLL_INTERVAL_MS);
    const sub = AppState.addEventListener('change', (s) => s === 'active' && void check());
    return () => {
      stopped = true;
      clearInterval(timer);
      sub.remove();
    };
  }, [alertsEnabled, userId, role]);

  return null;
}
