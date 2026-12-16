import { useLocalSearchParams } from 'expo-router';
import { OrderDetail } from '@/components/order/OrderDetail';

export default function ParentOrderDetail() {
  const { id, placed } = useLocalSearchParams<{ id: string; placed?: string }>();
  return <OrderDetail orderId={String(id)} role="parent" justPlaced={placed === '1'} />;
}
