import { NextResponse } from 'next/server';
import { z } from 'zod';
import { formatPrice } from '@/lib/pricing';

const notifyOrderSchema = z.object({
  order_number: z.string().min(1),
  customer_name: z.string().min(1),
  customer_phone: z.string().min(1),
  wilaya_id: z.number(),
  wilaya_name: z.string().optional(),
  commune: z.string().min(1),
  delivery_type: z.enum(['home', 'desk']),
  subtotal: z.number(),
  shipping_cost: z.number(),
  total_amount: z.number(),
  notes: z.string().optional(),
  items: z.array(
    z.object({
      product_name: z.string(),
      selected_color_name: z.string(),
      quantity: z.number(),
      applied_unit_price: z.number(),
      line_total: z.number(),
    })
  ),
});

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export async function POST(req: Request) {
  try {
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    // إذا لم يتم إعداد تلغرام بعد نتجاوز بصمت دون تعطيل الطلب
    if (!botToken || !chatId) {
      return NextResponse.json({ ok: true, skipped: true });
    }

    const body = await req.json();
    const parsed = notifyOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: 'بيانات الطلب غير صالحة للإشعار' },
        { status: 400 }
      );
    }

    const ord = parsed.data;
    const siteUrl =
      process.env.NEXT_PUBLIC_SITE_URL || 'https://eclate-de-boite.vercel.app';
    const wilayaLabel = ord.wilaya_name
      ? `${ord.wilaya_id} - ${ord.wilaya_name}`
      : `ولاية ${ord.wilaya_id}`;
    const deliveryLabel =
      ord.delivery_type === 'home' ? 'توصيل للمنزل' : 'استلام من المكتب (Stop Desk)';

    const itemsLines = ord.items
      .map(
        (item, i) =>
          `${i + 1}. <b>${escapeHtml(item.product_name)}</b>\n   • اللون: ${escapeHtml(
            item.selected_color_name
          )} | الكمية: <b>${item.quantity}</b> | الإجمالي: <b>${formatPrice(
            item.line_total
          )}</b>`
      )
      .join('\n');

    const lines = [
      `🛍️ <b>طلب جديد في متجر Éclat de Boîte</b>`,
      `━━━━━━━━━━━━━━━`,
      `🧾 <b>رقم الطلب:</b> <code>${escapeHtml(ord.order_number)}</code>`,
      `👤 <b>الزبون:</b> ${escapeHtml(ord.customer_name)}`,
      `📞 <b>الهاتف:</b> <code>${escapeHtml(ord.customer_phone)}</code>`,
      `📍 <b>الوجهة:</b> ${escapeHtml(wilayaLabel)} - ${escapeHtml(ord.commune)}`,
      `🚚 <b>التوصيل:</b> ${deliveryLabel}`,
      ``,
      `📦 <b>المنتجات:</b>`,
      itemsLines,
      ``,
      `💰 <b>المنتجات:</b> ${formatPrice(ord.subtotal)}`,
      `🚚 <b>الشحن:</b> ${formatPrice(ord.shipping_cost)}`,
      `✅ <b>المجموع للدفع:</b> <b>${formatPrice(ord.total_amount)}</b>`,
    ];

    if (ord.notes && ord.notes.trim()) {
      lines.push(`📝 <b>ملاحظات:</b> ${escapeHtml(ord.notes.trim())}`);
    }

    lines.push(
      `━━━━━━━━━━━━━━━`,
      `🔗 <a href="${siteUrl}/admin/orders?view=${encodeURIComponent(
        ord.order_number
      )}">فتح الطلب في لوحة التحكم</a>`
    );

    const tgRes = await fetch(
      `https://api.telegram.org/bot${botToken}/sendMessage`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: lines.join('\n'),
          parse_mode: 'HTML',
          disable_web_page_preview: true,
        }),
      }
    );

    if (!tgRes.ok) {
      const errText = await tgRes.text();
      console.error('Telegram API error:', errText);
      return NextResponse.json({ ok: false, error: 'Telegram API failed' }, { status: 502 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Notify order error:', err);
    return NextResponse.json({ ok: false, error: 'Internal error' }, { status: 500 });
  }
}
