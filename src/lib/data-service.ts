import { supabase, isSupabaseConfigured } from './supabase';
import { INITIAL_CATEGORIES, INITIAL_PRODUCTS, INITIAL_WILAYAS } from './mock-data';
import { Category, Product, WilayaShipping, Order, OrderStatus } from '@/types';

// المفاتيح المستخدمة في التخزين المحلي أثناء وضع التطوير أو قبل ربط Supabase
const STORAGE_KEYS = {
  PRODUCTS: 'app_products_v2',
  CATEGORIES: 'app_categories_v2',
  WILAYAS: 'app_wilayas_v1',
  ORDERS: 'app_orders_v2',
};

// أدوات المساعدة في التخزين المحلي
function getLocalItem<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined') return defaultValue;
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch {
    return defaultValue;
  }
}

function setLocalItem<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('Failed to save in localStorage', e);
  }
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// ============================================================================
// 0. رفع الصور (Supabase Storage أو التحويل المحلي في وضع المعاينة)
// ============================================================================
export async function uploadImage(
  file: File,
  folder: 'products' | 'categories' = 'products'
): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('يرجى اختيار ملف صورة صالح (JPG, PNG, WEBP)');
  }

  const maxMb = isSupabaseConfigured ? 5 : 1.5;
  if (file.size > maxMb * 1024 * 1024) {
    throw new Error(`حجم الصورة يجب أن لا يتجاوز ${maxMb} ميغابايت`);
  }

  if (isSupabaseConfigured && supabase) {
    const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const randomId = Math.random().toString(36).substring(2, 10);
    const filePath = `${folder}/${Date.now()}_${randomId}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from('store-images')
      .upload(filePath, file, { cacheControl: '3600', upsert: false });

    if (uploadError) {
      throw new Error(`فشل رفع الصورة إلى Supabase Storage: ${uploadError.message}`);
    }

    const { data } = supabase.storage.from('store-images').getPublicUrl(filePath);
    return data.publicUrl;
  }

  // وضع المعاينة المحلية: تحويل الصورة إلى Data URL للمعاينة الفورية
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('تعذر قراءة ملف الصورة محلياً'));
    reader.readAsDataURL(file);
  });
}

// ============================================================================
// 1. إدارة التصنيفات (Categories)
// ============================================================================
export async function getCategories(): Promise<Category[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('name');
    if (!error && data) return data as Category[];
  }

  // وضع الاحتياط / المحلي
  return getLocalItem<Category[]>(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES);
}

export async function saveCategory(category: Partial<Category>): Promise<Category> {
  if (isSupabaseConfigured && supabase) {
    const isUuid = Boolean(category.id && UUID_REGEX.test(category.id));
    if (isUuid && category.id) {
      const { data, error } = await supabase
        .from('categories')
        .update({
          name: category.name,
          slug: category.slug,
          image_url: category.image_url,
        })
        .eq('id', category.id)
        .select()
        .single();
      if (error) throw error;
      if (data) return data as Category;
    } else {
      const { data, error } = await supabase
        .from('categories')
        .insert({
          name: category.name,
          slug: category.slug,
          image_url: category.image_url,
        })
        .select()
        .single();
      if (error) throw error;
      if (data) return data as Category;
    }
  }

  // التخزين المحلي
  const current = getLocalItem<Category[]>(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES);
  if (category.id) {
    const updated = current.map((c) => (c.id === category.id ? ({ ...c, ...category } as Category) : c));
    setLocalItem(STORAGE_KEYS.CATEGORIES, updated);
    return updated.find((c) => c.id === category.id)!;
  } else {
    const newCat: Category = {
      id: `c_${Date.now()}`,
      name: category.name || '',
      slug: category.slug || `cat-${Date.now()}`,
      image_url: category.image_url || '',
      created_at: new Date().toISOString(),
    };
    setLocalItem(STORAGE_KEYS.CATEGORIES, [newCat, ...current]);
    return newCat;
  }
}

export async function deleteCategory(id: string): Promise<boolean> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('categories').delete().eq('id', id);
    if (!error) return true;
  }

  const current = getLocalItem<Category[]>(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES);
  setLocalItem(STORAGE_KEYS.CATEGORIES, current.filter((c) => c.id !== id));
  return true;
}

// ============================================================================
// 2. إدارة المنتجات (Products)
// ============================================================================
export async function getProducts(categoryId?: string, search?: string): Promise<Product[]> {
  if (isSupabaseConfigured && supabase) {
    let query = supabase
      .from('products')
      .select(`
        *,
        category:categories(*),
        colors:product_colors(*),
        price_tiers:product_price_tiers(*)
      `)
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (categoryId && categoryId !== 'all') {
      query = query.eq('category_id', categoryId);
    }
    if (search && search.trim() !== '') {
      query = query.ilike('name', `%${search.trim()}%`);
    }

    const { data, error } = await query;
    if (!error && data) return data as Product[];
  }

  // وضع الاحتياط / المحلي
  let products = getLocalItem<Product[]>(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS)
    .filter((p) => p.is_active !== false);

  if (categoryId && categoryId !== 'all') {
    products = products.filter((p) => p.category_id === categoryId);
  }

  if (search && search.trim() !== '') {
    const term = search.trim().toLowerCase();
    products = products.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term)
    );
  }

  return products;
}

export async function getAllProductsAdmin(): Promise<Product[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        category:categories(*),
        colors:product_colors(*),
        price_tiers:product_price_tiers(*)
      `)
      .order('created_at', { ascending: false });

    if (!error && data) return data as Product[];
  }

  return getLocalItem<Product[]>(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
}

export async function getProductById(id: string): Promise<Product | null> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        category:categories(*),
        colors:product_colors(*),
        price_tiers:product_price_tiers(*)
      `)
      .eq('id', id)
      .single();

    if (!error && data) return data as Product;
  }

  const products = getLocalItem<Product[]>(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
  return products.find((p) => p.id === id) || null;
}

export async function saveProduct(product: Partial<Product>): Promise<Product> {
  const defaultColors =
    product.colors && product.colors.length > 0
      ? product.colors
      : [
          {
            color_name: 'أخضر زمردي',
            hex_code: '#0F382A',
            image_url: '/images/IMG-20261031-WA0060.jpg',
            is_available: true,
          },
        ];

  const isUuid = Boolean(product.id && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(product.id));

  if (isSupabaseConfigured && supabase) {
    try {
      let savedProductId = isUuid ? product.id : undefined;

      if (savedProductId) {
        const { error } = await supabase
          .from('products')
          .update({
            category_id: product.category_id || null,
            name: product.name,
            description: product.description,
            base_price: product.base_price,
            has_tiered_pricing: Boolean(product.has_tiered_pricing),
            is_active: product.is_active ?? true,
            stock_status: product.stock_status || 'available',
          })
          .eq('id', savedProductId);

        if (error) throw error;
      } else {
        const { data, error } = await supabase
          .from('products')
          .insert({
            category_id: product.category_id || null,
            name: product.name,
            description: product.description,
            base_price: product.base_price,
            has_tiered_pricing: Boolean(product.has_tiered_pricing),
            is_active: product.is_active ?? true,
            stock_status: product.stock_status || 'available',
          })
          .select()
          .single();

        if (error || !data) throw error;
        savedProductId = data.id;
      }

      if (savedProductId) {
        await supabase.from('product_colors').delete().eq('product_id', savedProductId);
        await supabase.from('product_colors').insert(
          defaultColors.map((c) => ({
            product_id: savedProductId,
            color_name: c.color_name,
            hex_code: c.hex_code,
            image_url: c.image_url,
            is_available: c.is_available ?? true,
          }))
        );

        await supabase.from('product_price_tiers').delete().eq('product_id', savedProductId);
        if (product.has_tiered_pricing && product.price_tiers && product.price_tiers.length > 0) {
          await supabase.from('product_price_tiers').insert(
            product.price_tiers.map((t) => ({
              product_id: savedProductId,
              min_quantity: t.min_quantity,
              unit_price: t.unit_price,
            }))
          );
        }

        const fetched = await getProductById(savedProductId);
        if (fetched) return fetched;
      }
    } catch (e) {
      console.warn('Could not save product to Supabase, falling back to local store', e);
    }
  }

  const current = getLocalItem<Product[]>(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);

  if (product.id) {
    const updated = current.map((p) =>
      p.id === product.id ? ({ ...p, ...product } as Product) : p
    );
    setLocalItem(STORAGE_KEYS.PRODUCTS, updated);
    return updated.find((p) => p.id === product.id)!;
  } else {
    const newProduct: Product = {
      id: `p_${Date.now()}`,
      name: product.name || '',
      category_id: product.category_id || '',
      description: product.description || '',
      base_price: product.base_price || 0,
      has_tiered_pricing: Boolean(product.has_tiered_pricing),
      is_active: product.is_active ?? true,
      stock_status: product.stock_status || 'available',
      created_at: new Date().toISOString(),
      colors: defaultColors,
      price_tiers: product.price_tiers || [],
    };
    setLocalItem(STORAGE_KEYS.PRODUCTS, [newProduct, ...current]);
    return newProduct;
  }
}

export async function deleteProduct(id: string): Promise<boolean> {
  if (isSupabaseConfigured && supabase) {
    await supabase.from('products').delete().eq('id', id);
  }
  const current = getLocalItem<Product[]>(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
  setLocalItem(STORAGE_KEYS.PRODUCTS, current.filter((p) => p.id !== id));
  return true;
}

// ============================================================================
// 3. إدارة الولايات وأسعار التوصيل (Wilayas Shipping)
// ============================================================================
export async function getWilayas(): Promise<WilayaShipping[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('wilayas_shipping')
      .select('*')
      .order('id');
    if (!error && data && data.length > 0) return data as WilayaShipping[];
  }

  return getLocalItem<WilayaShipping[]>(STORAGE_KEYS.WILAYAS, INITIAL_WILAYAS);
}

export async function updateWilaya(
  id: number,
  homePrice: number,
  deskPrice: number,
  isActive: boolean
): Promise<WilayaShipping> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('wilayas_shipping')
      .update({
        home_delivery_price: homePrice,
        desk_delivery_price: deskPrice,
        is_active: isActive,
      })
      .eq('id', id)
      .select()
      .single();

    if (!error && data) return data as WilayaShipping;
  }

  const current = getLocalItem<WilayaShipping[]>(STORAGE_KEYS.WILAYAS, INITIAL_WILAYAS);
  const updated = current.map((w) =>
    w.id === id
      ? {
          ...w,
          home_delivery_price: homePrice,
          desk_delivery_price: deskPrice,
          is_active: isActive,
        }
      : w
  );
  setLocalItem(STORAGE_KEYS.WILAYAS, updated);
  return updated.find((w) => w.id === id)!;
}

// ============================================================================
// 4. إدارة الطلبات (Orders)
// ============================================================================
export async function createOrder(orderInput: {
  customer_name: string;
  customer_phone: string;
  wilaya_id: number;
  commune: string;
  delivery_type: 'home' | 'desk';
  subtotal: number;
  shipping_cost: number;
  total_amount: number;
  notes?: string;
  items: Array<{
    product_id: string;
    product_name: string;
    selected_color_name: string;
    selected_color_hex?: string;
    selected_color_image?: string;
    quantity: number;
    applied_unit_price: number;
    line_total: number;
  }>;
}): Promise<Order> {
  // توليد رقم طلب تسلسلي مقروء مثال: ORD-8472
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const orderNumber = `ORD-${randomSuffix}`;

  const wilayas = await getWilayas();
  const wilaya = wilayas.find((w) => w.id === orderInput.wilaya_id);

  const newOrder: Order = {
    id: `ord_${Date.now()}`,
    order_number: orderNumber,
    customer_name: orderInput.customer_name,
    customer_phone: orderInput.customer_phone,
    wilaya_id: orderInput.wilaya_id,
    wilaya_name: wilaya ? wilaya.name_ar : '',
    commune: orderInput.commune,
    delivery_type: orderInput.delivery_type,
    subtotal: orderInput.subtotal,
    shipping_cost: orderInput.shipping_cost,
    total_amount: orderInput.total_amount,
    status: 'new',
    notes: orderInput.notes || '',
    created_at: new Date().toISOString(),
    items: orderInput.items,
  };

  if (isSupabaseConfigured && supabase) {
    try {
      // المحاولة الأولى عبر الدالة الآمنة RPC لضمان الذرية وتوافق RLS الصارم
      const { data: rpcOrder, error: rpcError } = await supabase.rpc('create_public_order', {
        p_order_number: orderNumber,
        p_customer_name: orderInput.customer_name,
        p_customer_phone: orderInput.customer_phone,
        p_wilaya_id: orderInput.wilaya_id,
        p_commune: orderInput.commune,
        p_delivery_type: orderInput.delivery_type,
        p_subtotal: orderInput.subtotal,
        p_shipping_cost: orderInput.shipping_cost,
        p_total_amount: orderInput.total_amount,
        p_notes: orderInput.notes || null,
        p_items: orderInput.items.map((item) => ({
          product_id: UUID_REGEX.test(item.product_id) ? item.product_id : null,
          product_name: item.product_name,
          selected_color_name: item.selected_color_name,
          quantity: item.quantity,
          applied_unit_price: item.applied_unit_price,
          line_total: item.line_total,
        })),
      });

      if (!rpcError && rpcOrder) {
        newOrder.id = (rpcOrder as { id?: string }).id || newOrder.id;
        return newOrder;
      }

      if (rpcError && !rpcError.message?.includes('create_public_order')) {
        throw rpcError;
      }

      // احتياطي إذا لم تُثبت دالة RPC بعد
      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .insert({
          order_number: orderNumber,
          customer_name: orderInput.customer_name,
          customer_phone: orderInput.customer_phone,
          wilaya_id: orderInput.wilaya_id,
          commune: orderInput.commune,
          delivery_type: orderInput.delivery_type,
          subtotal: orderInput.subtotal,
          shipping_cost: orderInput.shipping_cost,
          total_amount: orderInput.total_amount,
          status: 'new',
          notes: orderInput.notes || null,
        })
        .select()
        .single();

      if (!orderError && orderData) {
        const orderId = orderData.id;
        const itemsToInsert = orderInput.items.map((item) => ({
          order_id: orderId,
          product_id: UUID_REGEX.test(item.product_id) ? item.product_id : null,
          product_name: item.product_name,
          selected_color_name: item.selected_color_name,
          quantity: item.quantity,
          applied_unit_price: item.applied_unit_price,
          line_total: item.line_total,
        }));

        await supabase.from('order_items').insert(itemsToInsert);
        newOrder.id = orderId;
        return newOrder;
      }
    } catch (e) {
      console.error('Failed to insert order to Supabase:', e);
      throw e;
    }
  }

  // حفظ في التخزين المحلي في وضع المعاينة فقط (عند عدم ربط Supabase)
  const currentOrders = getLocalItem<Order[]>(STORAGE_KEYS.ORDERS, []);
  setLocalItem(STORAGE_KEYS.ORDERS, [newOrder, ...currentOrders]);

  return newOrder;
}

export async function getOrders(status?: string, search?: string): Promise<Order[]> {
  if (isSupabaseConfigured && supabase) {
    try {
      let query = supabase
        .from('orders')
        .select(`
          *,
          wilaya:wilayas_shipping(name_ar),
          items:order_items(*)
        `)
        .order('created_at', { ascending: false });

      if (status && status !== 'all') {
        query = query.eq('status', status);
      }

      const { data, error } = await query;
      if (!error && data) {
        let mapped: Order[] = data.map((row: Record<string, unknown>) => ({
          ...(row as unknown as Order),
          wilaya_name: (row.wilaya as { name_ar?: string } | null)?.name_ar || '',
        }));

        if (search && search.trim() !== '') {
          const term = search.trim().toLowerCase();
          mapped = mapped.filter(
            (o) =>
              o.order_number.toLowerCase().includes(term) ||
              o.customer_name.toLowerCase().includes(term) ||
              o.customer_phone.includes(term)
          );
        }
        return mapped;
      }
    } catch (e) {
      console.warn('Could not fetch orders from Supabase', e);
    }
  }

  let orders = getLocalItem<Order[]>(STORAGE_KEYS.ORDERS, []);

  // إذا كانت القائمة فارغة في البداية ننشئ عينة غنية من طلبيات حقيقية للعرض التوضيحي
  if (orders.length === 0) {
    const demoOrders: Order[] = [
      {
        id: 'ord_demo_6',
        order_number: 'ORD-1006',
        customer_name: 'كريم بلقاسم (مجوهرات وهران)',
        customer_phone: '0661987654',
        wilaya_id: 31,
        wilaya_name: 'وهران',
        commune: 'بئر الجير',
        delivery_type: 'desk',
        subtotal: 21500,
        shipping_cost: 350,
        total_amount: 21850,
        status: 'new',
        notes: 'الرجاء التأكيد عبر واتساب أو اتصال سريع',
        created_at: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
        items: [
          {
            product_id: 'p2',
            product_name: 'علبة طقم مجوهرات فاخرة مع إضاءة LED مدمجة',
            selected_color_name: 'أسود ملكي',
            selected_color_hex: '#1C1917',
            quantity: 15,
            applied_unit_price: 1100,
            line_total: 16500,
          },
          {
            product_id: 'p4',
            product_name: 'صينية عرض خواتم مخملية تتسع لـ 50 خاتماً',
            selected_color_name: 'أخضر زمردي',
            selected_color_hex: '#0F382A',
            quantity: 2,
            applied_unit_price: 2500,
            line_total: 5000,
          },
        ],
      },
      {
        id: 'ord_demo_5',
        order_number: 'ORD-1005',
        customer_name: 'سارة بوزيد',
        customer_phone: '0558443322',
        wilaya_id: 16,
        wilaya_name: 'الجزائر العاصمة',
        commune: 'سيدي يحيى - حيدرة',
        delivery_type: 'home',
        subtotal: 6800,
        shipping_cost: 450,
        total_amount: 7250,
        status: 'new',
        notes: 'توصيل للمنزل في الفترة المسائية',
        created_at: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
        items: [
          {
            product_id: 'p1',
            product_name: 'علبة خاتم مخملية ملكية مثمنة الأضلاع',
            selected_color_name: 'عنابي داكن',
            selected_color_hex: '#581825',
            quantity: 12,
            applied_unit_price: 420,
            line_total: 5040,
          },
          {
            product_id: 'p5',
            product_name: 'أكياس مجوهرات ورقية كرتونية فاخرة بمقابض شريط حريري',
            selected_color_name: 'وردي باودر',
            selected_color_hex: '#E8D5CE',
            quantity: 10,
            applied_unit_price: 150,
            line_total: 1500,
          },
        ],
      },
      {
        id: 'ord_demo_4',
        order_number: 'ORD-1004',
        customer_name: 'أحمد بن علي',
        customer_phone: '0555123456',
        wilaya_id: 16,
        wilaya_name: 'الجزائر العاصمة',
        commune: 'باب الزوار',
        delivery_type: 'home',
        subtotal: 4200,
        shipping_cost: 450,
        total_amount: 4650,
        status: 'confirmed',
        notes: 'يرجى الاتصال قبل الوصول بنصف ساعة',
        created_at: new Date(Date.now() - 6 * 3600 * 1000).toISOString(),
        items: [
          {
            product_id: 'p1',
            product_name: 'علبة خاتم مخملية ملكية مثمنة الأضلاع',
            selected_color_name: 'أخضر زمردي',
            selected_color_hex: '#0F382A',
            quantity: 10,
            applied_unit_price: 420,
            line_total: 4200,
          },
        ],
      },
      {
        id: 'ord_demo_3',
        order_number: 'ORD-1003',
        customer_name: 'مصطفى قندوز (صياغة التاج)',
        customer_phone: '0550112233',
        wilaya_id: 19,
        wilaya_name: 'سطيف',
        commune: 'حي 1014 مسكن',
        delivery_type: 'desk',
        subtotal: 37500,
        shipping_cost: 350,
        total_amount: 37850,
        status: 'shipped',
        notes: 'استلام في مكتب ياليدين سطيف المركز',
        created_at: new Date(Date.now() - 26 * 3600 * 1000).toISOString(),
        items: [
          {
            product_id: 'p5',
            product_name: 'أكياس مجوهرات ورقية كرتونية فاخرة بمقابض شريط حريري',
            selected_color_name: 'أسود ملكي',
            selected_color_hex: '#1C1917',
            quantity: 100,
            applied_unit_price: 150,
            line_total: 15000,
          },
          {
            product_id: 'p3',
            product_name: 'مانيكان حامل عرض سلاسل وأطقم مخملي عالي الجودة',
            selected_color_name: 'أخضر زمردي',
            selected_color_hex: '#0F382A',
            quantity: 10,
            applied_unit_price: 2250,
            line_total: 22500,
          },
        ],
      },
      {
        id: 'ord_demo_2',
        order_number: 'ORD-1002',
        customer_name: 'صالحة مرواني',
        customer_phone: '0770334455',
        wilaya_id: 25,
        wilaya_name: 'قسنطينة',
        commune: 'المدينة الجديدة علي منجلي',
        delivery_type: 'home',
        subtotal: 8900,
        shipping_cost: 550,
        total_amount: 9450,
        status: 'delivered',
        notes: 'تم الاستلام بنجاح',
        created_at: new Date(Date.now() - 50 * 3600 * 1000).toISOString(),
        items: [
          {
            product_id: 'p6',
            product_name: 'علبة وسادة مخملية فاخرة للساعات والأساور العريضة',
            selected_color_name: 'أسود ملكي',
            selected_color_hex: '#1C1917',
            quantity: 12,
            applied_unit_price: 740,
            line_total: 8880,
          },
        ],
      },
      {
        id: 'ord_demo_1',
        order_number: 'ORD-1001',
        customer_name: 'يوسف بلحاج',
        customer_phone: '0771889900',
        wilaya_id: 5,
        wilaya_name: 'باتنة',
        commune: 'وسط المدينة',
        delivery_type: 'home',
        subtotal: 12400,
        shipping_cost: 550,
        total_amount: 12950,
        status: 'delivered',
        notes: '',
        created_at: new Date(Date.now() - 74 * 3600 * 1000).toISOString(),
        items: [
          {
            product_id: 'p12',
            product_name: 'صينية عرض أساور وأطقم جلدية سوداء',
            selected_color_name: 'أسود جلدي',
            selected_color_hex: '#111827',
            quantity: 4,
            applied_unit_price: 3100,
            line_total: 12400,
          },
        ],
      },
    ];
    orders = demoOrders;
    setLocalItem(STORAGE_KEYS.ORDERS, orders);
  }

  if (status && status !== 'all') {
    orders = orders.filter((o) => o.status === status);
  }

  if (search && search.trim() !== '') {
    const term = search.trim().toLowerCase();
    orders = orders.filter(
      (o) =>
        o.order_number.toLowerCase().includes(term) ||
        o.customer_name.toLowerCase().includes(term) ||
        o.customer_phone.includes(term)
    );
  }

  return orders;
}

export async function getOrderByNumber(orderNumber: string): Promise<Order | null> {
  if (isSupabaseConfigured && supabase) {
    try {
      // قراءة الوصل عبر الدالة الآمنة RPC (لا تعرض بقية الطلبات)
      const { data: rpcData, error: rpcError } = await supabase.rpc('get_public_order_receipt', {
        p_order_number: orderNumber,
      });

      if (!rpcError && rpcData) {
        return rpcData as Order;
      }

      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          wilaya:wilayas_shipping(name_ar),
          items:order_items(*)
        `)
        .eq('order_number', orderNumber)
        .single();

      if (!error && data) {
        return {
          ...(data as unknown as Order),
          wilaya_name: (data.wilaya as { name_ar?: string } | null)?.name_ar || '',
        };
      }
    } catch (e) {
      console.warn('Could not fetch order from Supabase, checking local store', e);
    }
  }

  const orders = getLocalItem<Order[]>(STORAGE_KEYS.ORDERS, []);
  return orders.find((o) => o.order_number === orderNumber) || null;
}

export async function updateOrderStatus(orderId: string, status: OrderStatus): Promise<boolean> {
  if (isSupabaseConfigured && supabase) {
    await supabase.from('orders').update({ status }).eq('id', orderId);
  }

  const orders = getLocalItem<Order[]>(STORAGE_KEYS.ORDERS, []);
  const updated = orders.map((o) => (o.id === orderId ? { ...o, status } : o));
  setLocalItem(STORAGE_KEYS.ORDERS, updated);
  return true;
}
