import { useLocalSearchParams } from 'expo-router';
import { OrderDetail } from '@/components/order/OrderDetail';

export default function AdminOrderDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <OrderDetail orderId={String(id)} role="admin" />;
}
