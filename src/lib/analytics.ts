declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    ttq?: {
      track: (event: string, data?: Record<string, unknown>) => void;
      page: () => void;
    };
  }
}

export function trackViewContent(product: {
  id: string;
  name: string;
  price: number;
}) {
  if (typeof window === 'undefined') return;
  try {
    window.fbq?.('track', 'ViewContent', {
      content_ids: [product.id],
      content_name: product.name,
      content_type: 'product',
      value: product.price,
      currency: 'DZD',
    });
    window.ttq?.track('ViewContent', {
      content_id: product.id,
      content_name: product.name,
      content_type: 'product',
      value: product.price,
      currency: 'DZD',
    });
  } catch {
    // تجاهل أي أخطاء من إضافات حظر التتبع
  }
}

export function trackAddToCart(item: {
  id: string;
  name: string;
  quantity: number;
  price: number;
}) {
  if (typeof window === 'undefined') return;
  const totalValue = item.price * item.quantity;
  try {
    window.fbq?.('track', 'AddToCart', {
      content_ids: [item.id],
      content_name: item.name,
      content_type: 'product',
      quantity: item.quantity,
      value: totalValue,
      currency: 'DZD',
    });
    window.ttq?.track('AddToCart', {
      content_id: item.id,
      content_name: item.name,
      content_type: 'product',
      quantity: item.quantity,
      value: totalValue,
      currency: 'DZD',
    });
  } catch {
    // ignore
  }
}

export function trackInitiateCheckout(totalValue: number, itemCount: number) {
  if (typeof window === 'undefined') return;
  try {
    window.fbq?.('track', 'InitiateCheckout', {
      num_items: itemCount,
      value: totalValue,
      currency: 'DZD',
    });
    window.ttq?.track('InitiateCheckout', {
      quantity: itemCount,
      value: totalValue,
      currency: 'DZD',
    });
  } catch {
    // ignore
  }
}

export function trackPurchase(order: {
  orderNumber: string;
  totalAmount: number;
  itemIds: string[];
  itemCount: number;
}) {
  if (typeof window === 'undefined') return;
  try {
    window.fbq?.('track', 'Purchase', {
      content_ids: order.itemIds,
      content_type: 'product',
      num_items: order.itemCount,
      value: order.totalAmount,
      currency: 'DZD',
    });
    window.ttq?.track('CompletePayment', {
      content_id: order.orderNumber,
      content_type: 'product',
      quantity: order.itemCount,
      value: order.totalAmount,
      currency: 'DZD',
    });
  } catch {
    // ignore
  }
}
