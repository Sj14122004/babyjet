import { CartPill } from '@/components/nav/CartPill';
import { FloatingTabs } from '@/components/nav/FloatingTabs';
import { PARENT_LINKS } from '@/components/nav/links';
import { useCart } from '@/context/CartContext';

export default function ParentTabs() {
  const { count } = useCart();
  return <FloatingTabs links={PARENT_LINKS} badges={{ cart: count }} customHome backToHome headerRight={(name) => (name === 'products' ? <CartPill /> : null)} />;
}
