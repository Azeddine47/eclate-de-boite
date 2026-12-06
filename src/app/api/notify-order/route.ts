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

interface WhatsAppRecipient {
  phone: string;
  apiKey: string;
}

function normalizePhoneForCallMeBot(rawPhone: string): string {
  const cleaned = rawPhone.replace(/[\s\-()]/g, '');
  if (!cleaned) return '';
  if (cleaned.startsWith('+')) return cleaned;
  if (cleaned.startsWith('00')) return `+${cleaned.slice(2)}`;
  if (cleaned.startsWith('0') && cleaned.length === 10) {
    return `+213${cleaned.slice(1)}`;
  }
  return `+${cleaned}`;
}

function getWhatsAppRecipients(): WhatsAppRecipient[] {
  const recipientsMap = new Map<string, WhatsAppRecipient>();

  // الصيغة المفضلة لدعم رقم واحد أو عدة أرقام:
  // WHATSAPP_CALLMEBOT_RECIPIENTS=+213658232416:123456,+213555123456:654321
  const combinedEnv = process.env.WHATSAPP_CALLMEBOT_RECIPIENTS || '';
  if (combinedEnv.trim()) {
    const entries = combinedEnv
      .split(/[,;\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    for (const entry of entries) {
      const separatorIdx = entry.indexOf(':');
      if (separatorIdx === -1) continue;
      const phone = normalizePhoneForCallMeBot(entry.slice(0, separatorIdx));
      const apiKey = entry.slice(separatorIdx + 1).trim();
      if (phone && apiKey) {
        recipientsMap.set(phone, { phone, apiKey });
      }
    }
  }

  // دعم الصيغة المنفصلة أيضاً (رقم واحد أو قوائم متطابقة مفصولة بفاصلة):
  const singlePhoneEnv = process.env.WHATSAPP_PHONE || '';
  const singleKeyEnv = process.env.CALLMEBOT_API_KEY || '';
  if (singlePhoneEnv.trim() && singleKeyEnv.trim()) {
    const phones = singlePhoneEnv.split(',').map((s) => normalizePhoneForCallMeBot(s));
    const keys = singleKeyEnv.split(',').map((s) => s.trim());
    phones.forEach((phone, idx) => {
      const apiKey = keys[idx] || keys[0];
      if (phone && apiKey) {
        recipientsMap.set(phone, { phone, apiKey });
      }
    });
  }

  return Array.from(recipientsMap.values());
}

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
    const whatsappRecipients = getWhatsAppRecipients();

    // إذا لم يتم إعداد تلغرام أو واتساب بعد نتجاوز بصمت دون تعطيل الطلب
    if ((!botToken || !chatId) && whatsappRecipients.length === 0) {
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
    const orderAdminUrl = `${siteUrl}/admin/orders?view=${encodeURIComponent(
      ord.order_number
    )}`;

    const tasks: Promise<unknown>[] = [];

    // 1. إشعار تلغرام (إن كان مفعلاً)
    if (botToken && chatId) {
      const tgItems = ord.items
        .map(
          (item, i) =>
            `${i + 1}. <b>${escapeHtml(item.product_name)}</b>\n   • اللون: ${escapeHtml(
              item.selected_color_name
            )} | الكمية: <b>${item.quantity}</b> | الإجمالي: <b>${formatPrice(
              item.line_total
            )}</b>`
        )
        .join('\n');

      const tgLines = [
        `🛍️ <b>طلب جديد في متجر Éclat de Boîte</b>`,
        `━━━━━━━━━━━━━━━`,
        `🧾 <b>رقم الطلب:</b> <code>${escapeHtml(ord.order_number)}</code>`,
        `👤 <b>الزبون:</b> ${escapeHtml(ord.customer_name)}`,
        `📞 <b>الهاتف:</b> <code>${escapeHtml(ord.customer_phone)}</code>`,
        `📍 <b>الوجهة:</b> ${escapeHtml(wilayaLabel)} - ${escapeHtml(ord.commune)}`,
        `🚚 <b>التوصيل:</b> ${deliveryLabel}`,
        ``,
        `📦 <b>المنتجات:</b>`,
        tgItems,
        ``,
        `💰 <b>المنتجات:</b> ${formatPrice(ord.subtotal)}`,
        `🚚 <b>الشحن:</b> ${formatPrice(ord.shipping_cost)}`,
        `✅ <b>المجموع للدفع:</b> <b>${formatPrice(ord.total_amount)}</b>`,
      ];

      if (ord.notes && ord.notes.trim()) {
        tgLines.push(`📝 <b>ملاحظات:</b> ${escapeHtml(ord.notes.trim())}`);
      }

      tgLines.push(
        `━━━━━━━━━━━━━━━`,
        `🔗 <a href="${orderAdminUrl}">فتح الطلب في لوحة التحكم</a>`
      );

      tasks.push(
        fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: chatId,
            text: tgLines.join('\n'),
            parse_mode: 'HTML',
            disable_web_page_preview: true,
          }),
        }).then(async (res) => {
          if (!res.ok) {
            console.error('Telegram API error:', await res.text());
          }
        })
      );
    }

    // 2. إشعارات واتساب عبر CallMeBot (يدعم رقماً واحداً أو عدة أرقام بالتوازي)
    if (whatsappRecipients.length > 0) {
      const waItems = ord.items
        .map(
          (item, i) =>
            `${i + 1}. *${item.product_name}*\n   - اللون: ${item.selected_color_name} | الكمية: ${item.quantity} | المجموع: ${formatPrice(
              item.line_total
            )}`
        )
        .join('\n');

      const waLines = [
        `🛍️ *طلب جديد - Éclat de Boîte*`,
        `🧾 رقم الطلب: *${ord.order_number}*`,
        `👤 الزبون: ${ord.customer_name}`,
        `📞 الهاتف: ${ord.customer_phone}`,
        `📍 الوجهة: ${wilayaLabel} - ${ord.commune}`,
        `🚚 التوصيل: ${deliveryLabel}`,
        ``,
        `📦 *المنتجات:*`,
        waItems,
        ``,
        `💰 المنتجات: ${formatPrice(ord.subtotal)}`,
        `🚚 الشحن: ${formatPrice(ord.shipping_cost)}`,
        `✅ *الإجمالي للدفع: ${formatPrice(ord.total_amount)}*`,
      ];

      if (ord.notes && ord.notes.trim()) {
        waLines.push(`📝 ملاحظات: ${ord.notes.trim()}`);
      }

      waLines.push(`🔗 الإدارة: ${orderAdminUrl}`);
      const waMessage = waLines.join('\n');

      for (const recipient of whatsappRecipients) {
        const params = new URLSearchParams({
          phone: recipient.phone,
          text: waMessage,
          apikey: recipient.apiKey,
        });

        tasks.push(
          fetch(`https://api.callmebot.com/whatsapp.php?${params.toString()}`, {
            method: 'GET',
          }).then(async (res) => {
            if (!res.ok) {
              console.error(
                `CallMeBot error for ${recipient.phone}:`,
                await res.text()
              );
            }
          })
        );
      }
    }

    await Promise.allSettled(tasks);

    return NextResponse.json({
      ok: true,
      telegram: Boolean(botToken && chatId),
      whatsappRecipientsCount: whatsappRecipients.length,
    });
  } catch (err) {
    console.error('Notify order error:', err);
    return NextResponse.json({ ok: false, error: 'Internal error' }, { status: 500 });
  }
}
