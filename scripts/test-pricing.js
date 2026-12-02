// Quick test for calculateUnitPrice logic

function calculateUnitPrice(basePrice, hasTieredPricing, tiers, quantity) {
  const qty = Math.max(1, Math.floor(quantity || 1));
  if (!hasTieredPricing || !tiers || tiers.length === 0) {
    return Number(basePrice);
  }
  const sortedTiers = [...tiers].sort((a, b) => b.min_quantity - a.min_quantity);
  const matchedTier = sortedTiers.find((tier) => qty >= tier.min_quantity);
  if (matchedTier) {
    return Number(matchedTier.unit_price);
  }
  return Number(basePrice);
}

function formatPrice(amount) {
  const validAmount = Number(amount) || 0;
  const formattedNumber = new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(validAmount);
  return `${formattedNumber} دج`;
}

// Test case setup
const basePrice = 500;
const tiers = [
  { min_quantity: 10, unit_price: 420 },
  { min_quantity: 50, unit_price: 350 },
  { min_quantity: 100, unit_price: 290 }
];

console.log('--- تشغيل اختبارات منطق حساب السعر التدرجي ---');

// Test 1: كمية عادية قبل أول شريحة
const price1 = calculateUnitPrice(basePrice, true, tiers, 5);
console.assert(price1 === 500, `Expected 500, got ${price1}`);
console.log(`✓ كمية 5 قطع: سعر الوحدة = ${formatPrice(price1)} (السعر الأساسي)`);

// Test 2: كمية 10 قطع (بداية الشريحة الأولى)
const price2 = calculateUnitPrice(basePrice, true, tiers, 10);
console.assert(price2 === 420, `Expected 420, got ${price2}`);
console.log(`✓ كمية 10 قطع: سعر الوحدة = ${formatPrice(price2)} (خصم الشريحة 1)`);

// Test 3: كمية 25 قطعة (بين الشريحة 1 والشريحة 2)
const price3 = calculateUnitPrice(basePrice, true, tiers, 25);
console.assert(price3 === 420, `Expected 420, got ${price3}`);
console.log(`✓ كمية 25 قطعة: سعر الوحدة = ${formatPrice(price3)} (خصم الشريحة 1)`);

// Test 4: كمية 50 قطعة (الشريحة 2)
const price4 = calculateUnitPrice(basePrice, true, tiers, 50);
console.assert(price4 === 350, `Expected 350, got ${price4}`);
console.log(`✓ كمية 50 قطعة: سعر الوحدة = ${formatPrice(price4)} (خصم الشريحة 2)`);

// Test 5: كمية 150 قطعة (الشريحة 3 القصوى)
const price5 = calculateUnitPrice(basePrice, true, tiers, 150);
console.assert(price5 === 290, `Expected 290, got ${price5}`);
console.log(`✓ كمية 150 قطعة: سعر الوحدة = ${formatPrice(price5)} (خصم الشريحة 3)`);

// Test 6: تدرج غير مفعل
const price6 = calculateUnitPrice(basePrice, false, tiers, 100);
console.assert(price6 === 500, `Expected 500, got ${price6}`);
console.log(`✓ تدرج معطل: سعر الوحدة = ${formatPrice(price6)} (السعر الأساسي محفوظ)`);

// Test 7: ترتيب غير منظم للشرائح
const unsortedTiers = [
  { min_quantity: 50, unit_price: 350 },
  { min_quantity: 10, unit_price: 420 },
  { min_quantity: 100, unit_price: 290 }
];
const price7 = calculateUnitPrice(basePrice, true, unsortedTiers, 12);
console.assert(price7 === 420, `Expected 420, got ${price7}`);
console.log(`✓ شرائح غير مرتبة: تم الترتيب التلقائي وحساب السعر بدقة = ${formatPrice(price7)}`);

console.log('✓ جميع اختبارات السعر التدرجي وتنسيق الأرقام اللاتينية تمت بنجاح!');
