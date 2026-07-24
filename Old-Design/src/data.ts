export const initialPlaces = [
  {
    id: 1,
    name: 'المكتب التجاري المصري',
    category: 'حكومي',
    rating: 4.8,
    reviewsCount: 124,
    address: 'إسطنبول - الفاتح - شارع الوطن',
    phone: '+90 212 555 0000',
    image: 'https://picsum.photos/seed/office/400/300',
    status: 'مفتوح الآن',
    description: 'المكتب التجاري التابع للقنصلية المصرية في إسطنبول، يقدم الخدمات التجارية وتسهيلات الاستثمار للمصريين والأتراك.',
    reviews: [
      { id: 1, user: 'أحمد علي', rating: 5, comment: 'خدمة ممتازة وموظفين متعاونين جداً.', date: 'منذ يومين' },
      { id: 2, user: 'سارة محمد', rating: 4, comment: 'الإجراءات سريعة ولكن يفضل الحجز مسبقاً.', date: 'منذ أسبوع' }
    ]
  },
  {
    id: 2,
    name: 'مطعم النيل للمأكولات المصرية',
    category: 'مطاعم',
    rating: 4.5,
    reviewsCount: 850,
    address: 'إسطنبول - تقسيم - شارع الاستقلال',
    phone: '+90 212 444 1111',
    image: 'https://picsum.photos/seed/food/400/300',
    status: 'مفتوح الآن',
    description: 'أشهر مطعم مصري في قلب إسطنبول، يقدم الكشري والملوخية والمشويات المصرية الأصيلة بنكهة لا تقاوم.',
    reviews: [
      { id: 1, user: 'محمود حسن', rating: 5, comment: 'أفضل كشري أكلته في تركيا، الطعم مصري 100%.', date: 'منذ 3 أيام' }
    ]
  },
  {
    id: 3,
    name: 'مستشفى ميديكال بارك (مترجمين عرب)',
    category: 'صحة',
    rating: 4.2,
    reviewsCount: 2100,
    address: 'إسطنبول - غازي عثمان باشا',
    phone: '+90 212 333 2222',
    image: 'https://picsum.photos/seed/hospital/400/300',
    status: 'مفتوح الآن',
    description: 'مستشفى متكامل يضم نخبة من الأطباء مع توفير خدمة الترجمة العربية مجاناً للمرضى العرب.',
    reviews: []
  },
  {
    id: 4,
    name: 'مكتب الأوائل للقبول الجامعي',
    category: 'تعليم',
    rating: 4.9,
    reviewsCount: 45,
    address: 'أنقرة - كيزيلاي',
    phone: '+90 312 111 3333',
    image: 'https://picsum.photos/seed/edu/400/300',
    status: 'مغلق حالياً',
    description: 'متخصصون في تأمين القبولات الجامعية في الجامعات التركية الحكومية والخاصة مع خصومات حصرية.',
    reviews: []
  },
  {
    id: 5,
    name: 'شركة النخبة للعقارات',
    category: 'عقارات',
    rating: 4.7,
    reviewsCount: 230,
    address: 'إسطنبول - باشاك شهير',
    phone: '+90 212 777 8888',
    image: 'https://picsum.photos/seed/realestate/400/300',
    status: 'مفتوح الآن',
    description: 'نساعدك في إيجاد منزل أحلامك في تركيا، متخصصون في مجمعات باشاك شهير السكنية.',
    reviews: []
  },
  {
    id: 6,
    name: 'وكالة سفاري للسياحة والرحلات',
    category: 'سياحة',
    rating: 4.6,
    reviewsCount: 150,
    address: 'إسطنبول - أكسراي',
    phone: '+90 212 666 9999',
    image: 'https://picsum.photos/seed/tourism/400/300',
    status: 'مفتوح الآن',
    description: 'رحلات سياحية يومية إلى سبانجا، بورصة، وشيلة وأغوا بأسعار تنافسية ومرشدين عرب.',
    reviews: []
  }
];

export const listings = [
  {
    id: 1,
    title: 'غرفة للإيجار في شقة مشتركة - الفاتح',
    price: '₺4,500',
    category: 'سكن',
    location: 'إسطنبول - الفاتح',
    position: { lat: 41.0122, lng: 28.9712 },
    time: 'منذ ساعتين',
    image: 'https://picsum.photos/seed/room/400/300',
    user: 'محمد علي',
    isVerified: true,
    isFeatured: true
  },
  {
    id: 2,
    title: 'طقم كنبات مستعمل بحالة ممتازة',
    price: '₺8,000',
    category: 'أثاث',
    location: 'إسطنبول - باشاك شهير',
    position: { lat: 41.1044, lng: 28.7911 },
    time: 'منذ 5 ساعات',
    image: 'https://picsum.photos/seed/sofa/400/300',
    user: 'سارة أحمد',
    isVerified: false,
    isFeatured: false
  },
  {
    id: 3,
    title: 'مطلوب موظف مبيعات لشركة شحن',
    price: 'راتب مجزي',
    category: 'وظائف',
    location: 'إسطنبول - يني بوسنا',
    position: { lat: 40.9930, lng: 28.8310 },
    time: 'منذ يوم',
    image: 'https://picsum.photos/seed/job/400/300',
    user: 'شركة النيل للشحن',
    isVerified: true,
    isFeatured: true
  },
  {
    id: 4,
    title: 'سيارة تويوتا كورولا 2020 للبيع',
    price: '₺950,000',
    category: 'سيارات',
    location: 'مرسين',
    position: { lat: 36.8121, lng: 34.6415 },
    time: 'منذ يومين',
    image: 'https://picsum.photos/seed/car/400/300',
    user: 'ياسين محمود',
    isVerified: true,
    isFeatured: false
  }
];
