import { z } from 'zod';

// التحقق من رقم الهاتف الجزائري القياسي (يبدأ بـ 05، 06، أو 07 متبوعاً بـ 8 أرقام)
const algerianPhoneRegex = /^(0)(5|6|7)[0-9]{8}$/;

export const checkoutSchema = z.object({
  customer_name: z
    .string()
    .min(3, { message: 'يرجى إدخال الاسم الكامل (3 أحرف على الأقل)' })
    .max(100, { message: 'الاسم طويل جداً' }),
  customer_phone: z
    .string()
    .trim()
    .refine((val) => algerianPhoneRegex.test(val.replace(/\s+/g, '')), {
      message: 'يرجى إدخال رقم هاتف جزائري صالح (مثال: 0555123456 أو 0661123456 أو 0770123456)',
    }),
  wilaya_id: z.coerce
    .number()
    .min(1, { message: 'يرجى اختيار الولاية' })
    .max(58, { message: 'ولاية غير صالحة' }),
  commune: z
    .string()
    .min(2, { message: 'يرجى إدخال اسم البلدية والعنوان بدقة' }),
  delivery_type: z.enum(['home', 'desk'], {
    required_error: 'يرجى اختيار نوع التوصيل',
  }),
  notes: z.string().optional(),
});

export type CheckoutFormData = z.infer<typeof checkoutSchema>;

export const productSchema = z.object({
  name: z.string().min(3, { message: 'اسم المنتج مطلوب (3 أحرف على الأقل)' }),
  category_id: z.string().min(1, { message: 'يرجى اختيار التصنيف' }),
  description: z.string().min(10, { message: 'الوصف مطلوب (10 أحرف على الأقل)' }),
  base_price: z.coerce.number().positive({ message: 'السعر يجب أن يكون أكبر من 0' }),
  has_tiered_pricing: z.boolean().default(false),
  stock_status: z.enum(['available', 'out_of_stock']).default('available'),
  is_active: z.boolean().default(true),
});

export type ProductFormData = z.infer<typeof productSchema>;

export const categorySchema = z.object({
  name: z.string().min(2, { message: 'اسم التصنيف مطلوب' }),
  slug: z.string().min(2, { message: 'الاسم اللطيف (Slug) مطلوب' }),
  image_url: z
    .string()
    .min(1, { message: 'يرجى إدخال مسار أو رابط صورة صالح' })
    .refine((val) => val.startsWith('/') || /^https?:\/\//i.test(val), {
      message: 'يجب أن يبدأ المسار بـ / أو https://',
    }),
});

export type CategoryFormData = z.infer<typeof categorySchema>;
