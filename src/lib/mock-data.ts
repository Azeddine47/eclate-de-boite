import { Category, Product, WilayaShipping } from '@/types';

export const INITIAL_WILAYAS: WilayaShipping[] = [
  { id: 1, name_ar: 'أدرار', home_delivery_price: 1100, desk_delivery_price: 700, is_active: true },
  { id: 2, name_ar: 'الشلف', home_delivery_price: 650, desk_delivery_price: 400, is_active: true },
  { id: 3, name_ar: 'الأغواط', home_delivery_price: 750, desk_delivery_price: 450, is_active: true },
  { id: 4, name_ar: 'أم البواقي', home_delivery_price: 700, desk_delivery_price: 400, is_active: true },
  { id: 5, name_ar: 'باتنة', home_delivery_price: 650, desk_delivery_price: 400, is_active: true },
  { id: 6, name_ar: 'بجاية', home_delivery_price: 650, desk_delivery_price: 400, is_active: true },
  { id: 7, name_ar: 'بسكرة', home_delivery_price: 750, desk_delivery_price: 450, is_active: true },
  { id: 8, name_ar: 'بشار', home_delivery_price: 950, desk_delivery_price: 600, is_active: true },
  { id: 9, name_ar: 'البليدة', home_delivery_price: 500, desk_delivery_price: 350, is_active: true },
  { id: 10, name_ar: 'البويرة', home_delivery_price: 600, desk_delivery_price: 400, is_active: true },
  { id: 11, name_ar: 'تمنراست', home_delivery_price: 1400, desk_delivery_price: 950, is_active: true },
  { id: 12, name_ar: 'تبسة', home_delivery_price: 750, desk_delivery_price: 450, is_active: true },
  { id: 13, name_ar: 'تلمسان', home_delivery_price: 750, desk_delivery_price: 450, is_active: true },
  { id: 14, name_ar: 'تيارت', home_delivery_price: 700, desk_delivery_price: 400, is_active: true },
  { id: 15, name_ar: 'تيزي وزو', home_delivery_price: 600, desk_delivery_price: 400, is_active: true },
  { id: 16, name_ar: 'الجزائر العاصمة', home_delivery_price: 450, desk_delivery_price: 300, is_active: true },
  { id: 17, name_ar: 'الجلفة', home_delivery_price: 750, desk_delivery_price: 450, is_active: true },
  { id: 18, name_ar: 'جيجل', home_delivery_price: 650, desk_delivery_price: 400, is_active: true },
  { id: 19, name_ar: 'سطيف', home_delivery_price: 650, desk_delivery_price: 400, is_active: true },
  { id: 20, name_ar: 'سعيدة', home_delivery_price: 750, desk_delivery_price: 450, is_active: true },
  { id: 21, name_ar: 'سكيكدة', home_delivery_price: 650, desk_delivery_price: 400, is_active: true },
  { id: 22, name_ar: 'سيدي بلعباس', home_delivery_price: 700, desk_delivery_price: 400, is_active: true },
  { id: 23, name_ar: 'عنابة', home_delivery_price: 650, desk_delivery_price: 400, is_active: true },
  { id: 24, name_ar: 'قالمة', home_delivery_price: 700, desk_delivery_price: 400, is_active: true },
  { id: 25, name_ar: 'قسنطينة', home_delivery_price: 650, desk_delivery_price: 400, is_active: true },
  { id: 26, name_ar: 'المدية', home_delivery_price: 600, desk_delivery_price: 400, is_active: true },
  { id: 27, name_ar: 'مستغانم', home_delivery_price: 650, desk_delivery_price: 400, is_active: true },
  { id: 28, name_ar: 'المسيلة', home_delivery_price: 700, desk_delivery_price: 400, is_active: true },
  { id: 29, name_ar: 'معسكر', home_delivery_price: 700, desk_delivery_price: 400, is_active: true },
  { id: 30, name_ar: 'ورقلة', home_delivery_price: 850, desk_delivery_price: 550, is_active: true },
  { id: 31, name_ar: 'وهران', home_delivery_price: 650, desk_delivery_price: 400, is_active: true },
  { id: 32, name_ar: 'البيض', home_delivery_price: 850, desk_delivery_price: 500, is_active: true },
  { id: 33, name_ar: 'إليزي', home_delivery_price: 1400, desk_delivery_price: 950, is_active: true },
  { id: 34, name_ar: 'برج بوعريريج', home_delivery_price: 650, desk_delivery_price: 400, is_active: true },
  { id: 35, name_ar: 'بومرداس', home_delivery_price: 500, desk_delivery_price: 350, is_active: true },
  { id: 36, name_ar: 'الطارف', home_delivery_price: 700, desk_delivery_price: 450, is_active: true },
  { id: 37, name_ar: 'تندوف', home_delivery_price: 1400, desk_delivery_price: 950, is_active: true },
  { id: 38, name_ar: 'تسمسيلت', home_delivery_price: 700, desk_delivery_price: 450, is_active: true },
  { id: 39, name_ar: 'الوادي', home_delivery_price: 800, desk_delivery_price: 500, is_active: true },
  { id: 40, name_ar: 'خنشلة', home_delivery_price: 750, desk_delivery_price: 450, is_active: true },
  { id: 41, name_ar: 'سوق أهراس', home_delivery_price: 750, desk_delivery_price: 450, is_active: true },
  { id: 42, name_ar: 'تيبازة', home_delivery_price: 500, desk_delivery_price: 350, is_active: true },
  { id: 43, name_ar: 'ميلة', home_delivery_price: 650, desk_delivery_price: 400, is_active: true },
  { id: 44, name_ar: 'عين الدفلى', home_delivery_price: 650, desk_delivery_price: 400, is_active: true },
  { id: 45, name_ar: 'النعامة', home_delivery_price: 850, desk_delivery_price: 500, is_active: true },
  { id: 46, name_ar: 'عين تموشنت', home_delivery_price: 700, desk_delivery_price: 400, is_active: true },
  { id: 47, name_ar: 'غرداية', home_delivery_price: 800, desk_delivery_price: 500, is_active: true },
  { id: 48, name_ar: 'غليزان', home_delivery_price: 650, desk_delivery_price: 400, is_active: true },
  { id: 49, name_ar: 'تيميمون', home_delivery_price: 1100, desk_delivery_price: 700, is_active: true },
  { id: 50, name_ar: 'برج باجي مختار', home_delivery_price: 1500, desk_delivery_price: 1000, is_active: true },
  { id: 51, name_ar: 'أولاد جلال', home_delivery_price: 750, desk_delivery_price: 450, is_active: true },
  { id: 52, name_ar: 'بني عباس', home_delivery_price: 1100, desk_delivery_price: 700, is_active: true },
  { id: 53, name_ar: 'عين صالح', home_delivery_price: 1200, desk_delivery_price: 800, is_active: true },
  { id: 54, name_ar: 'عين قزام', home_delivery_price: 1500, desk_delivery_price: 1000, is_active: true },
  { id: 55, name_ar: 'تقرت', home_delivery_price: 800, desk_delivery_price: 500, is_active: true },
  { id: 56, name_ar: 'جانت', home_delivery_price: 1400, desk_delivery_price: 950, is_active: true },
  { id: 57, name_ar: 'المغير', home_delivery_price: 800, desk_delivery_price: 500, is_active: true },
  { id: 58, name_ar: 'المنيعة', home_delivery_price: 900, desk_delivery_price: 600, is_active: true },
];

export const INITIAL_CATEGORIES: Category[] = [
  {
    id: 'c1',
    name: 'علب هدايا وأطقم فاخرة مخصصة',
    slug: 'custom-gift-boxes',
    image_url: '/images/IMG-20261031-WA0060.jpg',
  },
  {
    id: 'c2',
    name: 'صواني وألواح عرض الخواتم',
    slug: 'ring-display-trays',
    image_url: '/images/IMG-20261031-WA0035.jpg',
  },
  {
    id: 'c3',
    name: 'مانيكانات وحوامل عرض الأطقم',
    slug: 'necklace-mannequins',
    image_url: '/images/IMG-20261031-WA0104.jpg',
  },
  {
    id: 'c4',
    name: 'علب وصواني الساعات والأساور',
    slug: 'watch-bracelet-trays',
    image_url: '/images/IMG-20261031-WA0121.jpg',
  },
  {
    id: 'c5',
    name: 'ديكورات ومنصات واجهات المحلات',
    slug: 'showcase-decor',
    image_url: '/images/IMG-20261031-WA0154.jpg',
  },
];

export const INITIAL_PRODUCTS: Product[] = [
  // 1. علبة مجوهرات ملكية مخصصة Éclat de Boîte
  {
    id: 'p1',
    category_id: 'c1',
    name: 'علبة مجوهرات ملكية مخصصة Éclat de Boîte (طباعة ذهبية فاخرة)',
    description: 'علبة مربعة فاخرة مصنوعة من ورق مقوى صلب ذو ملمس محبب بلون رمادي داكن فاحم، مطبوعة بختم حراري ذهبي براق يحمل شعار التاج الملكي "Éclat de Boîte - My heart is yours". مثالية للعلامات الراقية ومحلات الذهب.',
    base_price: 380,
    has_tiered_pricing: true,
    is_active: true,
    stock_status: 'available',
    colors: [
      {
        color_name: 'رمادي حجري مذهب',
        hex_code: '#4A5568',
        image_url: '/images/IMG-20261031-WA0060.jpg',
        is_available: true,
      },
      {
        color_name: 'أسود فحمي مذهب',
        hex_code: '#18181B',
        image_url: '/images/IMG-20261031-WA0081.jpg',
        is_available: true,
      },
    ],
    price_tiers: [
      { min_quantity: 10, unit_price: 320 },
      { min_quantity: 50, unit_price: 280 },
      { min_quantity: 100, unit_price: 240 },
    ],
  },

  // 2. علبة أساور وسلاسل طولية وردي مخصصة
  {
    id: 'p2',
    category_id: 'c1',
    name: 'علبة أساور وسلاسل طولية مخصصة Éclat de Boîte وردي باستيل',
    description: 'علبة طولية ناعمة للأساور والقلائد بطلاء وردي باستيل ناعم ومختومة بالذهب الحراري الفاخر "Éclat de Boîte". مبطنة من الداخل لحماية الأساور الذهبية والفضية من الاحتكاك.',
    base_price: 420,
    has_tiered_pricing: true,
    is_active: true,
    stock_status: 'available',
    colors: [
      {
        color_name: 'وردي باستيل ناعم',
        hex_code: '#F3D2DC',
        image_url: '/images/IMG-20261031-WA0064.jpg',
        is_available: true,
      },
      {
        color_name: 'أبيض عاجي مذهب',
        hex_code: '#F8F6F0',
        image_url: '/images/IMG-20261031-WA0142.jpg',
        is_available: true,
      },
    ],
    price_tiers: [
      { min_quantity: 12, unit_price: 360 },
      { min_quantity: 48, unit_price: 310 },
      { min_quantity: 100, unit_price: 260 },
    ],
  },

  // 3. علبة طقم فاخرة أحمر مذهب بربطة ساتان
  {
    id: 'p3',
    category_id: 'c1',
    name: 'علبة طقم مجوهرات فاخرة أحمر مذهب بفيونكة ساتان وبطانة مخملية',
    description: 'علبة هدايا كبيرة لأطقم المجوهرات الكاملة (عقد، سوار، خاتم، أقراط) باللون الأحمر الجذاب الملمس وربطة شريط ساتان حريري مع بطانة مخملية سوداء مانعة للانزلاق.',
    base_price: 850,
    has_tiered_pricing: true,
    is_active: true,
    stock_status: 'available',
    colors: [
      {
        color_name: 'أحمر قرمزي ساتان',
        hex_code: '#C53030',
        image_url: '/images/IMG-20261031-WA0068.jpg',
        is_available: true,
      },
      {
        color_name: 'أزرق كحلي ملكي',
        hex_code: '#1A365D',
        image_url: '/images/IMG-20261031-WA0081.jpg',
        is_available: true,
      },
    ],
    price_tiers: [
      { min_quantity: 10, unit_price: 750 },
      { min_quantity: 30, unit_price: 680 },
      { min_quantity: 60, unit_price: 590 },
    ],
  },

  // 4. صينية خشبية مخملية لعرض الخواتم (سعة 24 أو 100 خاتم)
  {
    id: 'p4',
    category_id: 'c2',
    name: 'صينية خشبية فاخرة مبطنة بالمخمل لعرض الخواتم في الفيترينات',
    description: 'صواني عرض مصنوعة من الخشب الطبيعي المشطوف بحرفية ومبطنة بمخمل كثيف عالي الجودة مع شقوق عرض منتظمة لتثبيت الخواتم بشكل عمودي واضح في فيترينات المحلات وجلسات البيع.',
    base_price: 3500,
    has_tiered_pricing: true,
    is_active: true,
    stock_status: 'available',
    colors: [
      {
        color_name: 'أزرق كحلي ملكي',
        hex_code: '#1E3A8A',
        image_url: '/images/IMG-20261031-WA0027.jpg',
        is_available: true,
      },
      {
        color_name: 'عنابي مخملي',
        hex_code: '#7F1D1D',
        image_url: '/images/IMG-20261031-WA0027.jpg',
        is_available: true,
      },
      {
        color_name: 'أبيض عاجي',
        hex_code: '#FAF8F5',
        image_url: '/images/IMG-20261031-WA0027.jpg',
        is_available: true,
      },
    ],
    price_tiers: [
      { min_quantity: 3, unit_price: 3200 },
      { min_quantity: 8, unit_price: 2900 },
      { min_quantity: 15, unit_price: 2600 },
    ],
  },

  // 5. لوح عرض خواتم مائل مخملي سعة 20 خاتم
  {
    id: 'p5',
    category_id: 'c2',
    name: 'لوح عرض خواتم مائل مخملي عاجي بإطارات عنابية سعة 20 خاتم',
    description: 'لوح عرض واجهات مائل زاوية 30 درجة لراحة العين، مبطن بمخمل بيج عاجي ناعم مع 20 إطاراً مربعاً باللون العنابي لتفخيم مظهر كل خاتم وإبراز فصوصه وبريقه للزبائن.',
    base_price: 1700,
    has_tiered_pricing: true,
    is_active: true,
    stock_status: 'available',
    colors: [
      {
        color_name: 'عاجي بإطار عنابي',
        hex_code: '#781726',
        image_url: '/images/IMG-20261031-WA0035.jpg',
        is_available: true,
      },
      {
        color_name: 'عاجي بإطار زمردي',
        hex_code: '#0F382A',
        image_url: '/images/IMG-20261031-WA0093.jpg',
        is_available: true,
      },
      {
        color_name: 'عاجي بإطار كحلي',
        hex_code: '#1E3A8A',
        image_url: '/images/IMG-20261031-WA0093.jpg',
        is_available: true,
      },
    ],
    price_tiers: [
      { min_quantity: 6, unit_price: 1550 },
      { min_quantity: 12, unit_price: 1400 },
      { min_quantity: 24, unit_price: 1250 },
    ],
  },

  // 6. مانيكان عرض أطقم مجوهرات بقاعدة ذهبية مع ريشة
  {
    id: 'p6',
    category_id: 'c3',
    name: 'مانيكان عرض أطقم مجوهرات ملكي بقاعدة ذهبية ميتاليك وريشة زينة',
    description: 'تمثال نصفي لعرض العقود والأطقم الفاخرة مصنوع من مادة صلبة مكسوة بقماش مذهب ناعم مع مثبت حلق وعقد، وقاعدة ميتاليك ذهبية عاكسة ومزينة بريشة فخمة تعطي انطباع القصور.',
    base_price: 7500,
    has_tiered_pricing: true,
    is_active: true,
    stock_status: 'available',
    colors: [
      {
        color_name: 'بيج عاجي مع ذهبي',
        hex_code: '#D4AF37',
        image_url: '/images/IMG-20261031-WA0104.jpg',
        is_available: true,
      },
    ],
    price_tiers: [
      { min_quantity: 2, unit_price: 7000 },
      { min_quantity: 4, unit_price: 6500 },
    ],
  },

  // 7. صينية وحافظة عرض ساعات وأساور جلدية ملكية خضراء (10 خانات)
  {
    id: 'p7',
    category_id: 'c4',
    name: 'صينية وحافظة عرض ساعات وأساور جلدية ملكية خضراء (10 خانات مع وسائد)',
    description: 'صينية عرض للساعات والأساور من تصميم نونو ديكو (NONO DECO) الفاخر مكسوة بجلد صناعي أخضر زمردي داكن ومقسمة إلى 10 خانات متساوية مع وسائد قابلة للإزالة.',
    base_price: 2600,
    has_tiered_pricing: true,
    is_active: true,
    stock_status: 'available',
    colors: [
      {
        color_name: 'أخضر زمردي داكن',
        hex_code: '#14342B',
        image_url: '/images/IMG-20261031-WA0121.jpg',
        is_available: true,
      },
    ],
    price_tiers: [
      { min_quantity: 3, unit_price: 2400 },
      { min_quantity: 6, unit_price: 2200 },
      { min_quantity: 12, unit_price: 1950 },
    ],
  },

  // 8. صينية مقسمة 15 خانة لعرض الساعات والأساور مع وسائد ساتانية
  {
    id: 'p8',
    category_id: 'c4',
    name: 'صينية عرض ساعات وأساور مقسمة 15 وسادة ساتانية كحلية فاخرة',
    description: 'صينية مخصصة للفيترينات والخزائن الزجاجية تحتوي على 15 وسادة منتفخة من الساتان الكحلي الفاخر لعرض الساعات الرجالية والنسائية والأساور العريضة بأناقة فائقة.',
    base_price: 3200,
    has_tiered_pricing: true,
    is_active: true,
    stock_status: 'available',
    colors: [
      {
        color_name: 'أزرق كحلي ساتان',
        hex_code: '#1E3A8A',
        image_url: '/images/IMG-20261031-WA0159.jpg',
        is_available: true,
      },
    ],
    price_tiers: [
      { min_quantity: 3, unit_price: 2900 },
      { min_quantity: 6, unit_price: 2600 },
      { min_quantity: 12, unit_price: 2350 },
    ],
  },

  // 9. حامل عرض أساور وساعات ثلاثي الطبقات (3 T-Bar) مع عمود ذهبي
  {
    id: 'p9',
    category_id: 'c4',
    name: 'حامل عرض أساور وساعات ثلاثي أسطواني (3 T-Bar) بمفصل معدني ذهبي',
    description: 'ستاند عرض ثلاثي الأسطوانات مكسو بمخمل كحلي مع عمود تثبيت ذهبي لامع، يتسع لعشرات الأساور والساعات لعرضها دفعة واحدة على واجهة المحل أو مكتب الصائغ.',
    base_price: 2900,
    has_tiered_pricing: true,
    is_active: true,
    stock_status: 'available',
    colors: [
      {
        color_name: 'أزرق كحلي مع ذهبي',
        hex_code: '#102A43',
        image_url: '/images/IMG-20261031-WA0133.jpg',
        is_available: true,
      },
    ],
    price_tiers: [
      { min_quantity: 2, unit_price: 2650 },
      { min_quantity: 5, unit_price: 2400 },
    ],
  },

  // 10. طقم منصة عرض فيترينة مجوهرات متكامل أبيض وذهبي
  {
    id: 'p10',
    category_id: 'c5',
    name: 'طقم منصة عرض فيترينة متكامل باللون الأبيض وإطارات ذهبية معكوسة',
    description: 'طقم ديكور عرض فيترينة متكامل يشمل لوحة خلفية بإطارات ذهبية هندسية عاكسة، مانيكان صدر لعقد، قاعدة سداسية للخواتم، وحوامل مخصصة للأقراط والأساور.',
    base_price: 12500,
    has_tiered_pricing: false,
    is_active: true,
    stock_status: 'available',
    colors: [
      {
        color_name: 'أبيض عاجي مع ذهبي ميرور',
        hex_code: '#FAF8F5',
        image_url: '/images/IMG-20261031-WA0143.jpg',
        is_available: true,
      },
    ],
    price_tiers: [],
  },

  // 11. مانيكان نصف صدر كحلي مخملي فاخر لعقد وأقراط
  {
    id: 'p11',
    category_id: 'c3',
    name: 'مانيكان نصف صدر كحلي مخملي لعرض العقود والقلائد مع مثبت أقراط',
    description: 'مانيكان أنيق بملمس مخملي أزرق غامق صلب مع قوس علوي لتثبيت الأقراط ومثبت أمامي للسلسال أو العقد لإبراز لمعانه وتفاصيله.',
    base_price: 2200,
    has_tiered_pricing: true,
    is_active: true,
    stock_status: 'available',
    colors: [
      {
        color_name: 'كحلي مخملي',
        hex_code: '#102A43',
        image_url: '/images/IMG-20261031-WA0126.jpg',
        is_available: true,
      },
    ],
    price_tiers: [
      { min_quantity: 4, unit_price: 1950 },
      { min_quantity: 8, unit_price: 1750 },
    ],
  },

  // 12. حامل عرض طقم مجوهرات ناعم سماوي
  {
    id: 'p12',
    category_id: 'c3',
    name: 'حامل عرض طقم مجوهرات كامل مخملي بلون أزرق سماوي ناعم',
    description: 'حامل مصمم بدقة لعرض أطقم الخطوبة والأعراس (سلسلة + خاتم مركزي علوي + أقراط متدلية) بلون أزرق سماوي ناعم مهدئ يبرز لمعان الفضة والألماس الأبيض.',
    base_price: 1900,
    has_tiered_pricing: true,
    is_active: true,
    stock_status: 'available',
    colors: [
      {
        color_name: 'أزرق سماوي ناعم (Baby Blue)',
        hex_code: '#B8CBE3',
        image_url: '/images/IMG-20261031-WA0163.jpg',
        is_available: true,
      },
    ],
    price_tiers: [
      { min_quantity: 4, unit_price: 1700 },
      { min_quantity: 10, unit_price: 1500 },
    ],
  },

  // 13. صينية عرض أطقم مجوهرات كاملة ملكية بيضاء
  {
    id: 'p13',
    category_id: 'c3',
    name: 'صينية عرض أطقم عرائس ملكية فاخرة مخمل أبيض ثلجي',
    description: 'صينية احترافية متكاملة بمساند متناسقة لعرض الكوليه العريض (كرافات)، سوار اليد، الحلق، وخاتم القمة بتناسق مبهر على خلفية بيضاء نقية.',
    base_price: 3800,
    has_tiered_pricing: true,
    is_active: true,
    stock_status: 'available',
    colors: [
      {
        color_name: 'أبيض ثلجي ناصع',
        hex_code: '#FFFFFF',
        image_url: '/images/IMG-20261031-WA0151.jpg',
        is_available: true,
      },
    ],
    price_tiers: [
      { min_quantity: 3, unit_price: 3400 },
      { min_quantity: 6, unit_price: 3000 },
    ],
  },

  // 14. باكيت علب هدايا وخواتم كرتونية بالفيونكة (24 علبة في الكرتون)
  {
    id: 'p14',
    category_id: 'c1',
    name: 'باكيت علب خواتم وهدايا كرتونية ملونة بفيونكة ساتان (كرتون سعة 24 علبة)',
    description: 'عبوة جملة اقتصادية تحتوي على 24 علبة هدايا مربعة بألوان منوعة مبهجة (وردي، فستقي، فضي، أحمر، رمادي، أسود) مع فيونكة ساتان جاهزة وبطانة إسفنجية داخلية مشقوقة للخواتم.',
    base_price: 2400,
    has_tiered_pricing: true,
    is_active: true,
    stock_status: 'available',
    colors: [
      {
        color_name: 'تشكيلة ألوان منوعة (باكيت 24 قطعة)',
        hex_code: '#B89B5E',
        image_url: '/images/IMG-20261031-WA0047.jpg',
        is_available: true,
      },
      {
        color_name: 'ألوان باستيل راقية (باكيت 24 قطعة)',
        hex_code: '#E8D5CE',
        image_url: '/images/IMG-20261031-WA0124.jpg',
        is_available: true,
      },
    ],
    price_tiers: [
      { min_quantity: 5, unit_price: 2100 },
      { min_quantity: 10, unit_price: 1850 },
      { min_quantity: 25, unit_price: 1650 },
    ],
  },

  // 15. باكيت علب أساور وسلاسل طولية ملونة
  {
    id: 'p15',
    category_id: 'c1',
    name: 'باكيت علب أساور وسلاسل طولية مزخرفة بربطة شريط ساتان (12 علبة)',
    description: 'علب مستطيلة طولية مخصصة للأساور والسلاسل والساعات، مصنوعة من ورق مقوى سميك مزخرف بملمس نافر وربطة فيونكة ساتان بلون مطابق.',
    base_price: 2800,
    has_tiered_pricing: true,
    is_active: true,
    stock_status: 'available',
    colors: [
      {
        color_name: 'ألوان مشكلة حيوية',
        hex_code: '#B89B5E',
        image_url: '/images/IMG-20261031-WA0055.jpg',
        is_available: true,
      },
      {
        color_name: 'ألوان كلاسيكية هادئة',
        hex_code: '#4A5568',
        image_url: '/images/IMG-20261031-WA0142.jpg',
        is_available: true,
      },
    ],
    price_tiers: [
      { min_quantity: 5, unit_price: 2500 },
      { min_quantity: 10, unit_price: 2200 },
      { min_quantity: 20, unit_price: 1950 },
    ],
  },

  // 16. حوامل عرض دائرية بيضاوية فردية (Bague + Motif)
  {
    id: 'p16',
    category_id: 'c2',
    name: 'حوامل عرض بيضاوية فردية للخواتم والموتيف (Bague + Motif) ألوان متعددة',
    description: 'قواعد عرض فردية بيضاوية مكسوة بمخمل ناعم تحمل مشبكاً للخاتم ومشبكاً للموتيف/التعليقة مع لمسة مسمار ذهبي صغير، لترتيب الفيترينات بطريقة احترافية.',
    base_price: 350,
    has_tiered_pricing: true,
    is_active: true,
    stock_status: 'available',
    colors: [
      {
        color_name: 'عنابي ملكي',
        hex_code: '#781726',
        image_url: '/images/IMG-20261031-WA0149.jpg',
        is_available: true,
      },
      {
        color_name: 'أخضر زمردي',
        hex_code: '#0F382A',
        image_url: '/images/IMG-20261031-WA0149.jpg',
        is_available: true,
      },
      {
        color_name: 'أزرق كحلي',
        hex_code: '#1E3A8A',
        image_url: '/images/IMG-20261031-WA0149.jpg',
        is_available: true,
      },
      {
        color_name: 'رمادي حجري',
        hex_code: '#4B5563',
        image_url: '/images/IMG-20261031-WA0149.jpg',
        is_available: true,
      },
      {
        color_name: 'أبيض عاجي',
        hex_code: '#FAF8F5',
        image_url: '/images/IMG-20261031-WA0149.jpg',
        is_available: true,
      },
    ],
    price_tiers: [
      { min_quantity: 12, unit_price: 300 },
      { min_quantity: 36, unit_price: 260 },
      { min_quantity: 72, unit_price: 220 },
    ],
  },

  // 17. ديكورات واجهات محلات المجوهرات المتكاملة متعددة القطع
  {
    id: 'p17',
    category_id: 'c5',
    name: 'طقم ديكور واجهات محلات مجوهرات متكامل متعدد المستويات والقطع (تصنيع بالطلب)',
    description: 'مجموعة ديكور متكاملة لتجهيز فيترينات ومحلات الذهب والمجوهرات بالكامل، تشمل مدرجات العرض، مانيكانات الصدر المتعددة، صواني الخواتم، حوامل الأساور، بكسوة مخملية مقاومة للتآكل.',
    base_price: 38000,
    has_tiered_pricing: false,
    is_active: true,
    stock_status: 'available',
    colors: [
      {
        color_name: 'أبيض عاجي ملكي',
        hex_code: '#FAF8F5',
        image_url: '/images/IMG-20261031-WA0154.jpg',
        is_available: true,
      },
      {
        color_name: 'عنابي برونزي فاخر',
        hex_code: '#58111A',
        image_url: '/images/IMG-20261031-WA0154.jpg',
        is_available: true,
      },
      {
        color_name: 'أزرق كحلي غامق',
        hex_code: '#102A43',
        image_url: '/images/IMG-20261031-WA0154.jpg',
        is_available: true,
      },
    ],
    price_tiers: [],
  },
];
