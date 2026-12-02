-- ==============================================================================
-- متجر مستلزمات تعليب وعرض المجوهرات - سكيما قاعدة البيانات (Supabase PostgreSQL)
-- ==============================================================================

-- تفعيل امتداد UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. جدول التصنيفات (Categories)
CREATE TABLE IF NOT EXISTS public.categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    image_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. جدول المنتجات (Products)
CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    base_price NUMERIC(12, 2) NOT NULL CHECK (base_price >= 0),
    has_tiered_pricing BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    stock_status VARCHAR(50) DEFAULT 'available' CHECK (stock_status IN ('available', 'out_of_stock')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. جدول ألوان المنتج وصوره (Product Colors)
CREATE TABLE IF NOT EXISTS public.product_colors (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    color_name VARCHAR(100) NOT NULL,
    hex_code VARCHAR(30) NOT NULL,
    image_url TEXT NOT NULL,
    is_available BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT unique_product_color UNIQUE (product_id, color_name)
);

-- 4. جدول تدرج الأسعار (Product Price Tiers)
CREATE TABLE IF NOT EXISTS public.product_price_tiers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    min_quantity INTEGER NOT NULL CHECK (min_quantity > 0),
    unit_price NUMERIC(12, 2) NOT NULL CHECK (unit_price >= 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT unique_product_min_qty UNIQUE (product_id, min_quantity)
);

-- 5. جدول أسعار التوصيل للولايات الـ 58 (Wilayas Shipping)
CREATE TABLE IF NOT EXISTS public.wilayas_shipping (
    id INTEGER PRIMARY KEY CHECK (id BETWEEN 1 AND 58),
    name_ar VARCHAR(100) NOT NULL,
    home_delivery_price NUMERIC(10, 2) NOT NULL DEFAULT 600 CHECK (home_delivery_price >= 0),
    desk_delivery_price NUMERIC(10, 2) NOT NULL DEFAULT 400 CHECK (desk_delivery_price >= 0),
    is_active BOOLEAN DEFAULT true
);

-- 6. جدول الطلبات (Orders)
CREATE TABLE IF NOT EXISTS public.orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_number VARCHAR(50) NOT NULL UNIQUE,
    customer_name VARCHAR(255) NOT NULL,
    customer_phone VARCHAR(30) NOT NULL,
    wilaya_id INTEGER NOT NULL REFERENCES public.wilayas_shipping(id),
    commune VARCHAR(255) NOT NULL,
    delivery_type VARCHAR(20) NOT NULL CHECK (delivery_type IN ('home', 'desk')),
    subtotal NUMERIC(12, 2) NOT NULL CHECK (subtotal >= 0),
    shipping_cost NUMERIC(10, 2) NOT NULL CHECK (shipping_cost >= 0),
    total_amount NUMERIC(12, 2) NOT NULL CHECK (total_amount >= 0),
    status VARCHAR(30) NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'confirmed', 'shipped', 'delivered', 'cancelled')),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. جدول تفاصيل عناصر الطلب (Order Items)
CREATE TABLE IF NOT EXISTS public.order_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
    product_name VARCHAR(255) NOT NULL,
    selected_color_name VARCHAR(100) NOT NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    applied_unit_price NUMERIC(12, 2) NOT NULL CHECK (applied_unit_price >= 0),
    line_total NUMERIC(12, 2) NOT NULL CHECK (line_total >= 0)
);

-- فهارس لتحسين الأداء (Indexes)
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category_id);
CREATE INDEX IF NOT EXISTS idx_product_colors_product ON public.product_colors(product_id);
CREATE INDEX IF NOT EXISTS idx_product_tiers_product ON public.product_price_tiers(product_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON public.order_items(order_id);

-- ==============================================================================
-- صلاحيات الجداول على مستوى الأدوار (Schema & Table Privileges)
-- ==============================================================================
GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- صلاحيات القراءة العامة للواجهة (تخضع أيضاً لسياسات RLS أدناه)
GRANT SELECT ON public.categories, public.products, public.product_colors, public.product_price_tiers, public.wilayas_shipping TO anon, authenticated;

-- صلاحيات الإدارة الكاملة على الجداول (تخضع أيضاً لسياسات RLS للمصادق عليهم)
GRANT ALL ON public.categories, public.products, public.product_colors, public.product_price_tiers, public.wilayas_shipping, public.orders, public.order_items TO authenticated;

-- ==============================================================================
-- تفعيل سياسات الأمان على مستوى الصفوف (Row Level Security - RLS)
-- ==============================================================================
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_colors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_price_tiers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wilayas_shipping ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

-- قراءة عامة للبيانات المعروضة في المتجر (Public Read)
DROP POLICY IF EXISTS "Public read categories" ON public.categories;
CREATE POLICY "Public read categories" ON public.categories FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read products" ON public.products;
CREATE POLICY "Public read products" ON public.products FOR SELECT USING (is_active = true);

DROP POLICY IF EXISTS "Public read product_colors" ON public.product_colors;
CREATE POLICY "Public read product_colors" ON public.product_colors FOR SELECT USING (is_available = true);

DROP POLICY IF EXISTS "Public read product_price_tiers" ON public.product_price_tiers;
CREATE POLICY "Public read product_price_tiers" ON public.product_price_tiers FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read wilayas_shipping" ON public.wilayas_shipping;
CREATE POLICY "Public read wilayas_shipping" ON public.wilayas_shipping FOR SELECT USING (is_active = true);

-- إزالة سياسات القراءة العامة المفتوحة للطلبات لحماية خصوصية أرقام هواتف وعناوين الزبائن
DROP POLICY IF EXISTS "Public can insert orders" ON public.orders;
DROP POLICY IF EXISTS "Public can read own created order by number" ON public.orders;
DROP POLICY IF EXISTS "Public can insert order items" ON public.order_items;
DROP POLICY IF EXISTS "Public can read order items" ON public.order_items;

-- صلاحيات كاملة للمستخدمين المصادق عليهم (Admins / Authenticated)
DROP POLICY IF EXISTS "Admin full access categories" ON public.categories;
CREATE POLICY "Admin full access categories" ON public.categories FOR ALL USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin full access products" ON public.products;
CREATE POLICY "Admin full access products" ON public.products FOR ALL USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin full access product_colors" ON public.product_colors;
CREATE POLICY "Admin full access product_colors" ON public.product_colors FOR ALL USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin full access product_price_tiers" ON public.product_price_tiers;
CREATE POLICY "Admin full access product_price_tiers" ON public.product_price_tiers FOR ALL USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin full access wilayas_shipping" ON public.wilayas_shipping;
CREATE POLICY "Admin full access wilayas_shipping" ON public.wilayas_shipping FOR ALL USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin full access orders" ON public.orders;
CREATE POLICY "Admin full access orders" ON public.orders FOR ALL USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin full access order_items" ON public.order_items;
CREATE POLICY "Admin full access order_items" ON public.order_items FOR ALL USING (auth.role() = 'authenticated');

-- ==============================================================================
-- دوال RPC الآمنة لإنشاء وقراءة وصل الطلب للزبائن دون كشف بقية الطلبات
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.create_public_order(
    p_order_number VARCHAR(50),
    p_customer_name VARCHAR(255),
    p_customer_phone VARCHAR(30),
    p_wilaya_id INTEGER,
    p_commune VARCHAR(255),
    p_delivery_type VARCHAR(20),
    p_subtotal NUMERIC(12, 2),
    p_shipping_cost NUMERIC(10, 2),
    p_total_amount NUMERIC(12, 2),
    p_notes TEXT DEFAULT NULL,
    p_items JSONB DEFAULT '[]'::jsonb
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_order_id UUID;
    v_item JSONB;
BEGIN
    INSERT INTO public.orders (
        order_number, customer_name, customer_phone, wilaya_id,
        commune, delivery_type, subtotal, shipping_cost, total_amount, status, notes
    ) VALUES (
        p_order_number, p_customer_name, p_customer_phone, p_wilaya_id,
        p_commune, p_delivery_type, p_subtotal, p_shipping_cost, p_total_amount, 'new', p_notes
    )
    RETURNING id INTO v_order_id;

    FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
    LOOP
        INSERT INTO public.order_items (
            order_id, product_id, product_name, selected_color_name,
            quantity, applied_unit_price, line_total
        ) VALUES (
            v_order_id,
            NULLIF(v_item->>'product_id', '')::UUID,
            v_item->>'product_name',
            v_item->>'selected_color_name',
            (v_item->>'quantity')::INTEGER,
            (v_item->>'applied_unit_price')::NUMERIC(12, 2),
            (v_item->>'line_total')::NUMERIC(12, 2)
        );
    END LOOP;

    RETURN jsonb_build_object('id', v_order_id, 'order_number', p_order_number);
END;
$$;

CREATE OR REPLACE FUNCTION public.get_public_order_receipt(p_order_number VARCHAR(50))
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_result JSONB;
BEGIN
    SELECT jsonb_build_object(
        'id', o.id,
        'order_number', o.order_number,
        'customer_name', o.customer_name,
        'customer_phone', o.customer_phone,
        'wilaya_id', o.wilaya_id,
        'wilaya_name', w.name_ar,
        'commune', o.commune,
        'delivery_type', o.delivery_type,
        'subtotal', o.subtotal,
        'shipping_cost', o.shipping_cost,
        'total_amount', o.total_amount,
        'status', o.status,
        'notes', o.notes,
        'created_at', o.created_at,
        'items', COALESCE((
            SELECT jsonb_agg(jsonb_build_object(
                'id', oi.id,
                'order_id', oi.order_id,
                'product_id', oi.product_id,
                'product_name', oi.product_name,
                'selected_color_name', oi.selected_color_name,
                'quantity', oi.quantity,
                'applied_unit_price', oi.applied_unit_price,
                'line_total', oi.line_total
            ))
            FROM public.order_items oi
            WHERE oi.order_id = o.id
        ), '[]'::jsonb)
    ) INTO v_result
    FROM public.orders o
    LEFT JOIN public.wilayas_shipping w ON w.id = o.wilaya_id
    WHERE o.order_number = p_order_number
    LIMIT 1;

    RETURN v_result;
END;
$$;

REVOKE ALL ON FUNCTION public.create_public_order FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_public_order TO anon, authenticated;

REVOKE ALL ON FUNCTION public.get_public_order_receipt FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_order_receipt TO anon, authenticated;

-- ==============================================================================
-- إعداد حاوية تخزين الصور (Supabase Storage Bucket: store-images)
-- ==============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('store-images', 'store-images', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public read store-images" ON storage.objects;
CREATE POLICY "Public read store-images"
ON storage.objects FOR SELECT
USING (bucket_id = 'store-images');

DROP POLICY IF EXISTS "Admin upload store-images" ON storage.objects;
CREATE POLICY "Admin upload store-images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'store-images' AND auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin update store-images" ON storage.objects;
CREATE POLICY "Admin update store-images"
ON storage.objects FOR UPDATE
USING (bucket_id = 'store-images' AND auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin delete store-images" ON storage.objects;
CREATE POLICY "Admin delete store-images"
ON storage.objects FOR DELETE
USING (bucket_id = 'store-images' AND auth.role() = 'authenticated');

-- ==============================================================================
-- إدراج بيانات الولايات الجزائرية الـ 58 مع أسعار شحن افتراضية قياسية
-- ==============================================================================
INSERT INTO public.wilayas_shipping (id, name_ar, home_delivery_price, desk_delivery_price, is_active)
VALUES
(1, 'أدرار', 1100, 700, true),
(2, 'الشلف', 650, 400, true),
(3, 'الأغواط', 750, 450, true),
(4, 'أم البواقي', 700, 400, true),
(5, 'باتنة', 650, 400, true),
(6, 'بجاية', 650, 400, true),
(7, 'بسكرة', 750, 450, true),
(8, 'بشار', 950, 600, true),
(9, 'البليدة', 500, 350, true),
(10, 'البويرة', 600, 400, true),
(11, 'تمنراست', 1400, 950, true),
(12, 'تبسة', 750, 450, true),
(13, 'تلمسان', 750, 450, true),
(14, 'تيارت', 700, 400, true),
(15, 'تيزي وزو', 600, 400, true),
(16, 'الجزائر العاصمة', 450, 300, true),
(17, 'الجلفة', 750, 450, true),
(18, 'جيجل', 650, 400, true),
(19, 'سطيف', 650, 400, true),
(20, 'سعيدة', 750, 450, true),
(21, 'سكيكدة', 650, 400, true),
(22, 'سيدي بلعباس', 700, 400, true),
(23, 'عنابة', 650, 400, true),
(24, 'قالمة', 700, 400, true),
(25, 'قسنطينة', 650, 400, true),
(26, 'المدية', 600, 400, true),
(27, 'مستغانم', 650, 400, true),
(28, 'المسيلة', 700, 400, true),
(29, 'معسكر', 700, 400, true),
(30, 'ورقلة', 850, 550, true),
(31, 'وهران', 650, 400, true),
(32, 'البيض', 850, 500, true),
(33, 'إليزي', 1400, 950, true),
(34, 'برج بوعريريج', 650, 400, true),
(35, 'بومرداس', 500, 350, true),
(36, 'الطارف', 700, 450, true),
(37, 'تندوف', 1400, 950, true),
(38, 'تسمسيلت', 700, 450, true),
(39, 'الوادي', 800, 500, true),
(40, 'خنشلة', 750, 450, true),
(41, 'سوق أهراس', 750, 450, true),
(42, 'تيبازة', 500, 350, true),
(43, 'ميلة', 650, 400, true),
(44, 'عين الدفلى', 650, 400, true),
(45, 'النعامة', 850, 500, true),
(46, 'عين تموشنت', 700, 400, true),
(47, 'غرداية', 800, 500, true),
(48, 'غليزان', 650, 400, true),
(49, 'تيميمون', 1100, 700, true),
(50, 'برج باجي مختار', 1500, 1000, true),
(51, 'أولاد جلال', 750, 450, true),
(52, 'بني عباس', 1100, 700, true),
(53, 'عين صالح', 1200, 800, true),
(54, 'عين قزام', 1500, 1000, true),
(55, 'تقرت', 800, 500, true),
(56, 'جانت', 1400, 950, true),
(57, 'المغير', 800, 500, true),
(58, 'المنيعة', 900, 600, true)
ON CONFLICT (id) DO UPDATE SET
    name_ar = EXCLUDED.name_ar,
    home_delivery_price = EXCLUDED.home_delivery_price,
    desk_delivery_price = EXCLUDED.desk_delivery_price,
    is_active = EXCLUDED.is_active;

-- ==============================================================================
-- إدراج بيانات التصنيفات والمنتجات الكاملة (17 منتجاً - Éclat de Boîte)
-- ==============================================================================
INSERT INTO public.categories (id, name, slug, image_url) VALUES
('a0000000-0000-0000-0000-000000000001', 'علب هدايا وأطقم فاخرة مخصصة', 'custom-gift-boxes', '/images/IMG-20261031-WA0060.jpg'),
('a0000000-0000-0000-0000-000000000002', 'صواني وألواح عرض الخواتم', 'ring-display-trays', '/images/IMG-20261031-WA0035.jpg'),
('a0000000-0000-0000-0000-000000000003', 'مانيكانات وحوامل عرض الأطقم', 'necklace-mannequins', '/images/IMG-20261031-WA0104.jpg'),
('a0000000-0000-0000-0000-000000000004', 'علب وصواني الساعات والأساور', 'watch-bracelet-trays', '/images/IMG-20261031-WA0121.jpg'),
('a0000000-0000-0000-0000-000000000005', 'ديكورات ومنصات واجهات المحلات', 'showcase-decor', '/images/IMG-20261031-WA0154.jpg')
ON CONFLICT (slug) DO NOTHING;

-- 1. علبة مجوهرات ملكية مخصصة Éclat de Boîte
INSERT INTO public.products (id, category_id, name, description, base_price, has_tiered_pricing, is_active, stock_status) VALUES
('b0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'علبة مجوهرات ملكية مخصصة Éclat de Boîte (طباعة ذهبية فاخرة)', 'علبة مربعة فاخرة مصنوعة من ورق مقوى صلب ذو ملمس محبب بلون رمادي داكن فاحم، مطبوعة بختم حراري ذهبي براق يحمل شعار التاج الملكي "Éclat de Boîte - My heart is yours". مثالية للعلامات الراقية ومحلات الذهب.', 380.00, true, true, 'available'),
('b0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'علبة أساور وسلاسل طولية مخصصة Éclat de Boîte وردي باستيل', 'علبة طولية ناعمة للأساور والقلائد بطلاء وردي باستيل ناعم ومختومة بالذهب الحراري الفاخر "Éclat de Boîte". مبطنة من الداخل لحماية الأساور الذهبية والفضية من الاحتكاك.', 420.00, true, true, 'available'),
('b0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001', 'علبة طقم مجوهرات فاخرة أحمر مذهب بفيونكة ساتان وبطانة مخملية', 'علبة هدايا كبيرة لأطقم المجوهرات الكاملة (عقد، سوار، خاتم، أقراط) باللون الأحمر الجذاب الملمس وربطة شريط ساتان حريري مع بطانة مخملية سوداء مانعة للانزلاق.', 850.00, true, true, 'available'),
('b0000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000002', 'صينية خشبية فاخرة مبطنة بالمخمل لعرض الخواتم في الفيترينات', 'صواني عرض مصنوعة من الخشب الطبيعي المشطوف بحرفية ومبطنة بمخمل كثيف عالي الجودة مع شقوق عرض منتظمة لتثبيت الخواتم بشكل عمودي واضح في فيترينات المحلات وجلسات البيع.', 3500.00, true, true, 'available'),
('b0000000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000002', 'لوح عرض خواتم مائل مخملي عاجي بإطارات عنابية سعة 20 خاتم', 'لوح عرض واجهات مائل زاوية 30 درجة لراحة العين، مبطن بمخمل بيج عاجي ناعم مع 20 إطاراً مربعاً باللون العنابي لتفخيم مظهر كل خاتم وإبراز فصوصه وبريقه للزبائن.', 1700.00, true, true, 'available'),
('b0000000-0000-0000-0000-000000000006', 'a0000000-0000-0000-0000-000000000003', 'مانيكان عرض أطقم مجوهرات ملكي بقاعدة ذهبية ميتاليك وريشة زينة', 'تمثال نصفي لعرض العقود والأطقم الفاخرة مصنوع من مادة صلبة مكسوة بقماش مذهب ناعم مع مثبت حلق وعقد، وقاعدة ميتاليك ذهبية عاكسة ومزينة بريشة فخمة تعطي انطباع القصور.', 7500.00, true, true, 'available'),
('b0000000-0000-0000-0000-000000000007', 'a0000000-0000-0000-0000-000000000004', 'صينية وحافظة عرض ساعات وأساور جلدية ملكية خضراء (10 خانات مع وسائد)', 'صينية عرض للساعات والأساور من تصميم نونو ديكو (NONO DECO) الفاخر مكسوة بجلد صناعي أخضر زمردي داكن ومقسمة إلى 10 خانات متساوية مع وسائد قابلة للإزالة.', 2600.00, true, true, 'available'),
('b0000000-0000-0000-0000-000000000008', 'a0000000-0000-0000-0000-000000000004', 'صينية عرض ساعات وأساور مقسمة 15 وسادة ساتانية كحلية فاخرة', 'صينية مخصصة للفيترينات والخزائن الزجاجية تحتوي على 15 وسادة منتفخة من الساتان الكحلي الفاخر لعرض الساعات الرجالية والنسائية والأساور العريضة بأناقة فائقة.', 3200.00, true, true, 'available'),
('b0000000-0000-0000-0000-000000000009', 'a0000000-0000-0000-0000-000000000004', 'حامل عرض أساور وساعات ثلاثي أسطواني (3 T-Bar) بمفصل معدني ذهبي', 'ستاند عرض ثلاثي الأسطوانات مكسو بمخمل كحلي مع عمود تثبيت ذهبي لامع، يتسع لعشرات الأساور والساعات لعرضها دفعة واحدة على واجهة المحل أو مكتب الصائغ.', 2900.00, true, true, 'available'),
('b0000000-0000-0000-0000-000000000010', 'a0000000-0000-0000-0000-000000000005', 'طقم منصة عرض فيترينة متكامل باللون الأبيض وإطارات ذهبية معكوسة', 'طقم ديكور عرض فيترينة متكامل يشمل لوحة خلفية بإطارات ذهبية هندسية عاكسة، مانيكان صدر لعقد، قاعدة سداسية للخواتم، وحوامل مخصصة للأقراط والأساور.', 12500.00, false, true, 'available'),
('b0000000-0000-0000-0000-000000000011', 'a0000000-0000-0000-0000-000000000003', 'مانيكان نصف صدر كحلي مخملي لعرض العقود والقلائد مع مثبت أقراط', 'مانيكان أنيق بملمس مخملي أزرق غامق صلب مع قوس علوي لتثبيت الأقراط ومثبت أمامي للسلسال أو العقد لإبراز لمعانه وتفاصيله.', 2200.00, true, true, 'available'),
('b0000000-0000-0000-0000-000000000012', 'a0000000-0000-0000-0000-000000000003', 'حامل عرض طقم مجوهرات كامل مخملي بلون أزرق سماوي ناعم', 'حامل مصمم بدقة لعرض أطقم الخطوبة والأعراس (سلسلة + خاتم مركزي علوي + أقراط متدلية) بلون أزرق سماوي ناعم مهدئ يبرز لمعان الفضة والألماس الأبيض.', 1900.00, true, true, 'available'),
('b0000000-0000-0000-0000-000000000013', 'a0000000-0000-0000-0000-000000000003', 'صينية عرض أطقم عرائس ملكية فاخرة مخمل أبيض ثلجي', 'صينية احترافية متكاملة بمساند متناسقة لعرض الكوليه العريض (كرافات)، سوار اليد، الحلق، وخاتم القمة بتناسق مبهر على خلفية بيضاء نقية.', 3800.00, true, true, 'available'),
('b0000000-0000-0000-0000-000000000014', 'a0000000-0000-0000-0000-000000000001', 'باكيت علب خواتم وهدايا كرتونية ملونة بفيونكة ساتان (كرتون سعة 24 علبة)', 'عبوة جملة اقتصادية تحتوي على 24 علبة هدايا مربعة بألوان منوعة مبهجة (وردي، فستقي، فضي، أحمر، رمادي، أسود) مع فيونكة ساتان جاهزة وبطانة إسفنجية داخلية مشقوقة للخواتم.', 2400.00, true, true, 'available'),
('b0000000-0000-0000-0000-000000000015', 'a0000000-0000-0000-0000-000000000001', 'باكيت علب أساور وسلاسل طولية مزخرفة بربطة شريط ساتان (12 علبة)', 'علب مستطيلة طولية مخصصة للأساور والسلاسل والساعات، مصنوعة من ورق مقوى سميك مزخرف بملمس نافر وربطة فيونكة ساتان بلون مطابق.', 2800.00, true, true, 'available'),
('b0000000-0000-0000-0000-000000000016', 'a0000000-0000-0000-0000-000000000002', 'حوامل عرض بيضاوية فردية للخواتم والموتيف (Bague + Motif) ألوان متعددة', 'قواعد عرض فردية بيضاوية مكسوة بمخمل ناعم تحمل مشبكاً للخاتم ومشبكاً للموتيف/التعليقة مع لمسة مسمار ذهبي صغير، لترتيب الفيترينات بطريقة احترافية.', 350.00, true, true, 'available'),
('b0000000-0000-0000-0000-000000000017', 'a0000000-0000-0000-0000-000000000005', 'طقم ديكور واجهات محلات مجوهرات متكامل متعدد المستويات والقطع (تصنيع بالطلب)', 'مجموعة ديكور متكاملة لتجهيز فيترينات ومحلات الذهب والمجوهرات بالكامل، تشمل مدرجات العرض، مانيكانات الصدر المتعددة، صواني الخواتم، حوامل الأساور، بكسوة مخملية مقاومة للتآكل.', 38000.00, false, true, 'available')
ON CONFLICT (id) DO NOTHING;

-- ألوان المنتجات الـ 17
INSERT INTO public.product_colors (product_id, color_name, hex_code, image_url, is_available) VALUES
('b0000000-0000-0000-0000-000000000001', 'رمادي حجري مذهب', '#4A5568', '/images/IMG-20261031-WA0060.jpg', true),
('b0000000-0000-0000-0000-000000000001', 'أسود فحمي مذهب', '#18181B', '/images/IMG-20261031-WA0081.jpg', true),
('b0000000-0000-0000-0000-000000000002', 'وردي باستيل ناعم', '#F3D2DC', '/images/IMG-20261031-WA0064.jpg', true),
('b0000000-0000-0000-0000-000000000002', 'أبيض عاجي مذهب', '#F8F6F0', '/images/IMG-20261031-WA0142.jpg', true),
('b0000000-0000-0000-0000-000000000003', 'أحمر قرمزي ساتان', '#C53030', '/images/IMG-20261031-WA0068.jpg', true),
('b0000000-0000-0000-0000-000000000003', 'أزرق كحلي ملكي', '#1A365D', '/images/IMG-20261031-WA0081.jpg', true),
('b0000000-0000-0000-0000-000000000004', 'أزرق كحلي ملكي', '#1E3A8A', '/images/IMG-20261031-WA0027.jpg', true),
('b0000000-0000-0000-0000-000000000004', 'عنابي مخملي', '#7F1D1D', '/images/IMG-20261031-WA0027.jpg', true),
('b0000000-0000-0000-0000-000000000004', 'أبيض عاجي', '#FAF8F5', '/images/IMG-20261031-WA0027.jpg', true),
('b0000000-0000-0000-0000-000000000005', 'عاجي بإطار عنابي', '#781726', '/images/IMG-20261031-WA0035.jpg', true),
('b0000000-0000-0000-0000-000000000005', 'عاجي بإطار زمردي', '#0F382A', '/images/IMG-20261031-WA0093.jpg', true),
('b0000000-0000-0000-0000-000000000005', 'عاجي بإطار كحلي', '#1E3A8A', '/images/IMG-20261031-WA0093.jpg', true),
('b0000000-0000-0000-0000-000000000006', 'بيج عاجي مع ذهبي', '#D4AF37', '/images/IMG-20261031-WA0104.jpg', true),
('b0000000-0000-0000-0000-000000000007', 'أخضر زمردي داكن', '#14342B', '/images/IMG-20261031-WA0121.jpg', true),
('b0000000-0000-0000-0000-000000000008', 'أزرق كحلي ساتان', '#1E3A8A', '/images/IMG-20261031-WA0159.jpg', true),
('b0000000-0000-0000-0000-000000000009', 'أزرق كحلي مع ذهبي', '#102A43', '/images/IMG-20261031-WA0133.jpg', true),
('b0000000-0000-0000-0000-000000000010', 'أبيض عاجي مع ذهبي ميرور', '#FAF8F5', '/images/IMG-20261031-WA0143.jpg', true),
('b0000000-0000-0000-0000-000000000011', 'كحلي مخملي', '#102A43', '/images/IMG-20261031-WA0126.jpg', true),
('b0000000-0000-0000-0000-000000000012', 'أزرق سماوي ناعم (Baby Blue)', '#B8CBE3', '/images/IMG-20261031-WA0163.jpg', true),
('b0000000-0000-0000-0000-000000000013', 'أبيض ثلجي ناصع', '#FFFFFF', '/images/IMG-20261031-WA0151.jpg', true),
('b0000000-0000-0000-0000-000000000014', 'تشكيلة ألوان منوعة (باكيت 24 قطعة)', '#B89B5E', '/images/IMG-20261031-WA0047.jpg', true),
('b0000000-0000-0000-0000-000000000014', 'ألوان باستيل راقية (باكيت 24 قطعة)', '#E8D5CE', '/images/IMG-20261031-WA0124.jpg', true),
('b0000000-0000-0000-0000-000000000015', 'ألوان مشكلة حيوية', '#B89B5E', '/images/IMG-20261031-WA0055.jpg', true),
('b0000000-0000-0000-0000-000000000015', 'ألوان كلاسيكية هادئة', '#4A5568', '/images/IMG-20261031-WA0142.jpg', true),
('b0000000-0000-0000-0000-000000000016', 'عنابي ملكي', '#781726', '/images/IMG-20261031-WA0149.jpg', true),
('b0000000-0000-0000-0000-000000000016', 'أخضر زمردي', '#0F382A', '/images/IMG-20261031-WA0149.jpg', true),
('b0000000-0000-0000-0000-000000000016', 'أزرق كحلي', '#1E3A8A', '/images/IMG-20261031-WA0149.jpg', true),
('b0000000-0000-0000-0000-000000000016', 'رمادي حجري', '#4B5563', '/images/IMG-20261031-WA0149.jpg', true),
('b0000000-0000-0000-0000-000000000016', 'أبيض عاجي', '#FAF8F5', '/images/IMG-20261031-WA0149.jpg', true),
('b0000000-0000-0000-0000-000000000017', 'أبيض عاجي ملكي', '#FAF8F5', '/images/IMG-20261031-WA0154.jpg', true),
('b0000000-0000-0000-0000-000000000017', 'عنابي برونزي فاخر', '#58111A', '/images/IMG-20261031-WA0154.jpg', true),
('b0000000-0000-0000-0000-000000000017', 'أزرق كحلي غامق', '#102A43', '/images/IMG-20261031-WA0154.jpg', true)
ON CONFLICT DO NOTHING;

-- شرائح تدرج الأسعار (الجملة)
INSERT INTO public.product_price_tiers (product_id, min_quantity, unit_price) VALUES
('b0000000-0000-0000-0000-000000000001', 10, 320.00),
('b0000000-0000-0000-0000-000000000001', 50, 280.00),
('b0000000-0000-0000-0000-000000000001', 100, 240.00),
('b0000000-0000-0000-0000-000000000002', 12, 360.00),
('b0000000-0000-0000-0000-000000000002', 48, 310.00),
('b0000000-0000-0000-0000-000000000002', 100, 260.00),
('b0000000-0000-0000-0000-000000000003', 10, 750.00),
('b0000000-0000-0000-0000-000000000003', 30, 680.00),
('b0000000-0000-0000-0000-000000000003', 60, 590.00),
('b0000000-0000-0000-0000-000000000004', 3, 3200.00),
('b0000000-0000-0000-0000-000000000004', 8, 2900.00),
('b0000000-0000-0000-0000-000000000004', 15, 2600.00),
('b0000000-0000-0000-0000-000000000005', 6, 1550.00),
('b0000000-0000-0000-0000-000000000005', 12, 1400.00),
('b0000000-0000-0000-0000-000000000005', 24, 1250.00),
('b0000000-0000-0000-0000-000000000006', 2, 7000.00),
('b0000000-0000-0000-0000-000000000006', 4, 6500.00),
('b0000000-0000-0000-0000-000000000007', 3, 2400.00),
('b0000000-0000-0000-0000-000000000007', 6, 2200.00),
('b0000000-0000-0000-0000-000000000007', 12, 1950.00),
('b0000000-0000-0000-0000-000000000008', 3, 2900.00),
('b0000000-0000-0000-0000-000000000008', 6, 2600.00),
('b0000000-0000-0000-0000-000000000008', 12, 2350.00),
('b0000000-0000-0000-0000-000000000009', 2, 2650.00),
('b0000000-0000-0000-0000-000000000009', 5, 2400.00),
('b0000000-0000-0000-0000-000000000011', 4, 1950.00),
('b0000000-0000-0000-0000-000000000011', 8, 1750.00),
('b0000000-0000-0000-0000-000000000012', 4, 1700.00),
('b0000000-0000-0000-0000-000000000012', 10, 1500.00),
('b0000000-0000-0000-0000-000000000013', 3, 3400.00),
('b0000000-0000-0000-0000-000000000013', 6, 3000.00),
('b0000000-0000-0000-0000-000000000014', 5, 2100.00),
('b0000000-0000-0000-0000-000000000014', 10, 1850.00),
('b0000000-0000-0000-0000-000000000014', 25, 1650.00),
('b0000000-0000-0000-0000-000000000015', 5, 2500.00),
('b0000000-0000-0000-0000-000000000015', 10, 2200.00),
('b0000000-0000-0000-0000-000000000015', 20, 1950.00),
('b0000000-0000-0000-0000-000000000016', 12, 300.00),
('b0000000-0000-0000-0000-000000000016', 36, 260.00),
('b0000000-0000-0000-0000-000000000016', 72, 220.00)
ON CONFLICT DO NOTHING;
