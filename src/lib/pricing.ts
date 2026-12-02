import { PriceTier } from '@/types';

/**
 * دالة حساب سعر الوحدة الفعلي بناءً على تدرج الأسعار والكمية المطلوبة
 *
 * @param basePrice السعر الأساسي للوحدة
 * @param hasTieredPricing تفعيل تدرج الأسعار
 * @param tiers قائمة شرائح الأسعار (الحد الأدنى للكمية وسعر الوحدة)
 * @param quantity الكمية المختارة
 * @returns سعر الوحدة المطبق (بالدينار الجزائري)
 */
export function calculateUnitPrice(
  basePrice: number,
  hasTieredPricing: boolean,
  tiers: PriceTier[] | undefined | null,
  quantity: number
): number {
  const qty = Math.max(1, Math.floor(quantity || 1));

  // إذا كان تدرج الأسعار غير مفعل أو القائمة فارغة
  if (!hasTieredPricing || !tiers || tiers.length === 0) {
    return Number(basePrice);
  }

  // ترتيب الشرائح تنازلياً حسب الحد الأدنى للكمية (من الأكبر إلى الأصغر)
  const sortedTiers = [...tiers].sort((a, b) => b.min_quantity - a.min_quantity);

  // البحث عن أول شريحة تحقق شرط: الكمية المطلوبة >= الحد الأدنى للكمية
  const matchedTier = sortedTiers.find((tier) => qty >= tier.min_quantity);

  if (matchedTier) {
    return Number(matchedTier.unit_price);
  }

  // إذا لم يصل الزبون لأي شريحة، يتم تطبيق السعر الأساسي
  return Number(basePrice);
}

/**
 * حساب المجموع الكلي للسطر (سعر الوحدة * الكمية)
 */
export function calculateLineTotal(quantity: number, unitPrice: number): number {
  const qty = Math.max(1, Math.floor(quantity || 1));
  return Math.round(qty * unitPrice * 100) / 100;
}

/**
 * تنسيق السعر بالدينار الجزائري مع ضمان الأرقام اللاتينية القياسية (0-9)
 * مثال: 1500 -> "1,500 دج"
 */
export function formatPrice(amount: number): string {
  const validAmount = Number(amount) || 0;
  // استخدام en-US لتوليد أرقام لاتينية 0-9 دائماً مع فواصل الآلاف
  const formattedNumber = new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(validAmount);

  return `${formattedNumber} دج`;
}

/**
 * تنسيق الأرقام اللاتينية القياسية البسيطة (للهواتف، الكميات، المعرفات)
 */
export function formatLatinNumber(val: number | string): string {
  return String(val).replace(/[\u0660-\u0669]/g, (d) =>
    String(d.charCodeAt(0) - 1632)
  );
}

export interface ActiveTierInfo {
  basePrice: number;
  appliedPrice: number;
  isDiscounted: boolean;
  activeTier: PriceTier | null;
  nextTier: {
    min_quantity: number;
    unit_price: number;
    neededMore: number;
    savingAmount: number;
  } | null;
  savingPercent: number;
}

/**
 * إرجاع معلومات تفصيلية عن الشريحة الحالية والشريحة القادمة لتحفيز الزبون على زيادة الكمية
 */
export function getActiveTierInfo(
  basePrice: number,
  hasTieredPricing: boolean,
  tiers: PriceTier[] | undefined | null,
  quantity: number
): ActiveTierInfo {
  const validBasePrice = Number(basePrice) || 0;
  const appliedPrice = calculateUnitPrice(validBasePrice, hasTieredPricing, tiers, quantity);
  const isDiscounted = appliedPrice < validBasePrice;
  const savingPercent =
    isDiscounted && validBasePrice > 0
      ? Math.round(((validBasePrice - appliedPrice) / validBasePrice) * 100)
      : 0;

  if (!hasTieredPricing || !tiers || tiers.length === 0) {
    return {
      basePrice: validBasePrice,
      appliedPrice,
      isDiscounted: false,
      activeTier: null,
      nextTier: null,
      savingPercent: 0,
    };
  }

  // ترتيب تصاعدي للبحث عن الشريحة التالية
  const ascendingTiers = [...tiers].sort((a, b) => a.min_quantity - b.min_quantity);
  const activeTier = [...tiers]
    .sort((a, b) => b.min_quantity - a.min_quantity)
    .find((t) => quantity >= t.min_quantity) || null;

  const nextTierItem = ascendingTiers.find((t) => quantity < t.min_quantity);

  const nextTier = nextTierItem
    ? {
        min_quantity: nextTierItem.min_quantity,
        unit_price: nextTierItem.unit_price,
        neededMore: nextTierItem.min_quantity - quantity,
        savingAmount: validBasePrice - nextTierItem.unit_price,
      }
    : null;

  return {
    basePrice: validBasePrice,
    appliedPrice,
    isDiscounted,
    activeTier,
    nextTier,
    savingPercent,
  };
}
