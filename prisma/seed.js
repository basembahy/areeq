const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

const SEED_PRODUCTS = [
  {
    titleEn: 'Oud Malaki',
    titleAr: 'عود ملكي',
    slug: 'oud-malaki',
    subtitleEn: 'Smoked Cambodian Agarwood & Royal Amber',
    subtitleAr: 'عود كمبودي مدخّن مع العنبر الملكي',
    descriptionEn:
      'A commanding composition centered on aged Cambodian oud softened by warm labdanum resin, toasted cardamom, and dark vanilla bean. Built for evening presence and remarkable longevity.',
    descriptionAr:
      'توليفة فاخرة ترتكز على العود الكمبودي المعتّق الممزوج براتنج اللابدانوم الدافئ والهيل المحمّص والفانيليا الداكنة، بثبات استثنائي يليق بالمناسبات الراقية.',
    category: 'OUD_ORIENTAL',
    concentration: 'Extrait de Parfum',
    volumeMl: 100,
    topNotesEn: 'Cardamom, Saffron, Black Pepper',
    topNotesAr: 'هيل، زعفران، فلفل أسود',
    heartNotesEn: 'Aged Cambodian Oud, Smoked Incense, Labdanum',
    heartNotesAr: 'عود كمبودي معتّق، بخور مدخّن، لابدانوم',
    baseNotesEn: 'Royal Ambergris, Sandalwood, Madagascar Vanilla',
    baseNotesAr: 'عنبر ملكي، خشب الصندل، فانيليا مدغشقر',
    imageUrls: JSON.stringify(['/assets/products/oud-malaki.jpg']),
    price: 1850,
    originalPrice: 2200,
    stock: 18,
    featured: true,
    sortOrder: 1,
  },
  {
    titleEn: 'Amber Sultan',
    titleAr: 'عنبر السلطان',
    slug: 'amber-sultan',
    subtitleEn: 'Golden Benzoin, Myrrh & Honeyed Woods',
    subtitleAr: 'جاوي ذهبي مع المرّ والأخشاب الدافئة',
    descriptionEn:
      'Luminous golden amber distilled with Omani frankincense, sweet myrrh, and velvety tonka bean. Leaves an unmistakable warm halo from dusk until midnight.',
    descriptionAr:
      'عنبر ذهبي مضيء يتناغم مع اللبان العُماني والمرّ الحلو وحبوب التونكا المخملية، ليمنحك هالة دافئة لا تُنسى طوال المساء.',
    category: 'UNISEX',
    concentration: 'Extrait de Parfum',
    volumeMl: 100,
    topNotesEn: 'Bergamot, Omani Frankincense, Coriander',
    topNotesAr: 'برغموت، لبان عُماني، كزبرة',
    heartNotesEn: 'Golden Amber, Sweet Myrrh, Cinnamon Bark',
    heartNotesAr: 'عنبر ذهبي، مرّ حلو، قرفة',
    baseNotesEn: 'Siam Benzoin, Roasted Tonka, Patchouli Leaf',
    baseNotesAr: 'جاوي سيامي، تونكا محمّصة، باتشولي',
    imageUrls: JSON.stringify(['/assets/products/amber-sultan.jpg']),
    price: 1650,
    originalPrice: 1950,
    stock: 22,
    featured: true,
    sortOrder: 2,
  },
  {
    titleEn: 'Velvet Rose Noir',
    titleAr: 'فيلفيت روز نوار',
    slug: 'velvet-rose-noir',
    subtitleEn: 'Damask Rose Petals, Dark Oud & Praline',
    subtitleAr: 'بتلات الورد الدمشقي مع العود الداكن والبرالين',
    descriptionEn:
      'Crimson Damask rose steeped in smoky oud wood, spiced clove, and dark roasted praline. Opulent, romantic, and deeply magnetic.',
    descriptionAr:
      'ورد دمشقي قرمزي منقوع في خشب العود المدخّن والقرنفل والبرالين الداكن، عطر أنثوي فاخر يجمع بين الرقة والغموض.',
    category: 'WOMEN',
    concentration: 'Extrait de Parfum',
    volumeMl: 100,
    topNotesEn: 'Pink Pepper, Red Berries, Clove Bud',
    topNotesAr: 'فلفل وردي، توت أحمر، قرنفل',
    heartNotesEn: 'Damask Rose Absolute, Turkish Rose, Geranium',
    heartNotesAr: 'ورد دمشقي، ورد تركي، إبرة الراعي',
    baseNotesEn: 'Dark Oud, Praline, Cashmere Musk',
    baseNotesAr: 'عود داكن، برالين، مسك الكشمير',
    imageUrls: JSON.stringify(['/assets/products/velvet-rose-noir.jpg']),
    price: 1550,
    originalPrice: 1800,
    stock: 15,
    featured: true,
    sortOrder: 3,
  },
  {
    titleEn: 'Musk Al Layl',
    titleAr: 'مسك الليل',
    slug: 'musk-al-layl',
    subtitleEn: 'White Tahara Musk, Iris Butter & White Cedar',
    subtitleAr: 'مسك الطهارة الأبيض مع زبدة السوسن وخشب الأرز',
    descriptionEn:
      'Crisp, clean, and hypnotic. Pure white musk layered over Florentine iris butter, jasmine sambac, and soft silver cedarwood.',
    descriptionAr:
      'نقاء ساحر وهدوء فخم يجمع بين المسك الأبيض الصافي وزبدة السوسن وياسمين السامباك مع خشب الأرز الفضي الناعم.',
    category: 'UNISEX',
    concentration: 'Eau de Parfum',
    volumeMl: 100,
    topNotesEn: 'Aldehydes, Pear Blossom, White Tea',
    topNotesAr: 'ألدهيدات، زهر الكمثرى، شاي أبيض',
    heartNotesEn: 'Florentine Iris, Jasmine Sambac, Cotton Flower',
    heartNotesAr: 'سوسن فلورنسي، ياسمين، زهرة القطن',
    baseNotesEn: 'White Musk, Ambroxan, Silver Cedar',
    baseNotesAr: 'مسك أبيض، أمبروكسان، أرز فضي',
    imageUrls: JSON.stringify(['/assets/products/musk-al-layl.jpg']),
    price: 1350,
    originalPrice: null,
    stock: 30,
    featured: true,
    sortOrder: 4,
  },
  {
    titleEn: 'Saffron Leather',
    titleAr: 'سافرون ليذر',
    slug: 'saffron-leather',
    subtitleEn: 'Tuscan Black Leather, Red Saffron & Birch Smoke',
    subtitleAr: 'جلد أسود فاخر مع الزعفران الأحمر وخشب البتولا',
    descriptionEn:
      'Bold, structured, and unapologetically masculine. Supple black leather infused with Iranian saffron threads, thyme, and dry smoked birch.',
    descriptionAr:
      'عطر رجالي جريء ومتقن يمزج الجلد الأسود الفاخر بخيوط الزعفران الإيراني والزعتر وخشب البتولا المدخّن.',
    category: 'MEN',
    concentration: 'Extrait de Parfum',
    volumeMl: 100,
    topNotesEn: 'Red Saffron, Thyme, Raspberry Leaf',
    topNotesAr: 'زعفران أحمر، زعتر، ورق التوت',
    heartNotesEn: 'Black Suede Leather, Olibanum, Night Jasmine',
    heartNotesAr: 'جلد السويد الأسود، لبان، ياسمين ليلي',
    baseNotesEn: 'Smoked Birch, Vetiver, Dark Amber',
    baseNotesAr: 'بتولا مدخّنة، نجيل الهند، عنبر داكن',
    imageUrls: JSON.stringify(['/assets/products/saffron-leather.jpg']),
    price: 1750,
    originalPrice: 2050,
    stock: 14,
    featured: true,
    sortOrder: 5,
  },
  {
    titleEn: 'Areeq Royal Coffret',
    titleAr: 'مجموعة عريق الملكية',
    slug: 'areeq-royal-coffret',
    subtitleEn: 'Three 30ml Signature Extraits in Velvet Presentation Box',
    subtitleAr: 'ثلاث زجاجات 30 مل من أشهر إصدارات عريق في صندوق مخملي',
    descriptionEn:
      'Presented in a matte obsidian velvet coffret embossed in burnished gold: Oud Malaki, Amber Sultan, and Musk Al Layl in 30ml travel flacons.',
    descriptionAr:
      'تُقدَّم في صندوق مخملي أسود مطبوع بالذهب المعتّق، وتضم عود ملكي وعنبر السلطان ومسك الليل بحجم 30 مل لكل زجاجة — الهدية المثالية.',
    category: 'GIFT_SETS',
    concentration: 'Extrait de Parfum Trio',
    volumeMl: 90,
    topNotesEn: 'Saffron, Bergamot, White Tea',
    topNotesAr: 'زعفران، برغموت، شاي أبيض',
    heartNotesEn: 'Cambodian Oud, Golden Amber, Florentine Iris',
    heartNotesAr: 'عود كمبودي، عنبر ذهبي، سوسن',
    baseNotesEn: 'Sandalwood, Benzoin, White Musk',
    baseNotesAr: 'خشب الصندل، جاوي، مسك أبيض',
    imageUrls: JSON.stringify(['/assets/products/royal-gift-coffret.jpg']),
    price: 2450,
    originalPrice: 2850,
    stock: 12,
    featured: true,
    sortOrder: 6,
  },
  {
    titleEn: 'Qasr Al Bakhoor',
    titleAr: 'قصر البخور',
    slug: 'qasr-al-bakhoor',
    subtitleEn: 'Sacred Bakhoor Smoke, Dried Plum & Guaiac Wood',
    subtitleAr: 'دخان البخور الشرقي مع البرقوق المجفف وخشب الغاياك',
    descriptionEn:
      'Inspired by grand Arabian courtyards perfumed with artisanal bakhoor. Deep resinous smoke balanced with dark dried plum and creamy guaiac wood.',
    descriptionAr:
      'مستوحى من القصور العربية العابقة بالبخور الفاخر، يوازن بين الدخان الراتنجي العميق والبرقوق المجفف وخشب الغاياك الدافئ.',
    category: 'OUD_ORIENTAL',
    concentration: 'Extrait de Parfum',
    volumeMl: 100,
    topNotesEn: 'Dried Plum, Elemi Resin, Nutmeg',
    topNotesAr: 'برقوق مجفف، راتنج الإيليمي، جوزة الطيب',
    heartNotesEn: 'Arabian Bakhoor, Cypress, Smoked Rose',
    heartNotesAr: 'بخور عربي، سرو، ورد مدخّن',
    baseNotesEn: 'Guaiac Wood, Laotian Oud, Amberwood',
    baseNotesAr: 'خشب الغاياك، عود لاوسي، خشب العنبر',
    imageUrls: JSON.stringify(['/assets/products/qasr-al-bakhoor.jpg']),
    price: 1790,
    originalPrice: null,
    stock: 16,
    featured: false,
    sortOrder: 7,
  },
  {
    titleEn: 'Nile Bergamot & Vetiver',
    titleAr: 'برغموت النيل والفيتيفر',
    slug: 'nile-bergamot-vetiver',
    subtitleEn: 'Calabrian Bergamot, Haitian Vetiver & Ambergris',
    subtitleAr: 'برغموت كالابريا مع نجيل الهند الهايتي والعنبر الرمادي',
    descriptionEn:
      'An architectural daytime signature built for warm Cairo afternoons. Bright pressed citrus opens into crisp neroli and dry smoky vetiver.',
    descriptionAr:
      'عطر نهاري راقٍ مثالي لأجواء القاهرة الدافئة، يفتتح بنفحات البرغموت الطازج وزهر البرتقال على قاعدة جافة من نجيل الهند والعنبر.',
    category: 'MEN',
    concentration: 'Eau de Parfum',
    volumeMl: 100,
    topNotesEn: 'Calabrian Bergamot, Grapefruit Zest, Ginger',
    topNotesAr: 'برغموت، قشر الجريب فروت، زنجبيل',
    heartNotesEn: 'Egyptian Neroli, Rosemary, Green Tea',
    heartNotesAr: 'نيرولي مصري، إكليل الجبل، شاي أخضر',
    baseNotesEn: 'Haitian Vetiver, Cedarwood, Marine Ambergris',
    baseNotesAr: 'نجيل الهند، خشب الأرز، عنبر رمادي',
    imageUrls: JSON.stringify(['/assets/products/nile-bergamot.jpg']),
    price: 1420,
    originalPrice: 1600,
    stock: 25,
    featured: false,
    sortOrder: 8,
  },
  {
    titleEn: 'Sahara Vanilla Gold',
    titleAr: 'فانيليا الصحراء الذهبية',
    slug: 'sahara-vanilla-gold',
    subtitleEn: 'Bourbon Vanilla, Spiced Caramel & Cashmeran',
    subtitleAr: 'فانيليا بوربون مع الكراميل المتبّل والكشميران',
    descriptionEn:
      'Not an ordinary sweet scent — smoky Madagascar bourbon vanilla tempered by toasted almond, warm cinnamon, and dry cedarwood.',
    descriptionAr:
      'فانيليا بوربون مدخّنة غير تقليدية، متوازنة مع اللوز المحمّص والقرفة الدافئة وخشب الأرز لتمنحك جاذبية دافئة ومترفة.',
    category: 'WOMEN',
    concentration: 'Extrait de Parfum',
    volumeMl: 100,
    topNotesEn: 'Bitter Almond, Mandarin Blossom, Saffron',
    topNotesAr: 'لوز مرّ، زهر اليوسفي، زعفران',
    heartNotesEn: 'Bourbon Vanilla, Orchid, Spiced Caramel',
    heartNotesAr: 'فانيليا بوربون، أوركيد، كراميل متبّل',
    baseNotesEn: 'Cashmeran, Sandalwood, Golden Musk',
    baseNotesAr: 'كشميران، خشب الصندل، مسك ذهبي',
    imageUrls: JSON.stringify(['/assets/products/sahara-vanilla.jpg']),
    price: 1490,
    originalPrice: null,
    stock: 20,
    featured: false,
    sortOrder: 9,
  },
  {
    titleEn: 'Jasmine Al Qahira',
    titleAr: 'ياسمين القاهرة',
    slug: 'jasmine-al-qahira',
    subtitleEn: 'Egyptian Jasmine Grandiflorum, Tuberose & White Honey',
    subtitleAr: 'ياسمين مصري فاخر مع مسك الروم والعسل الأبيض',
    descriptionEn:
      'A tribute to Egypt’s legendary Nile Delta jasmine harvest at dawn. Intoxicating white petals warmed by golden orange blossom and soft honeyed sandalwood.',
    descriptionAr:
      'تحية لموسم قطاف الياسمين المصري في دلتا النيل عند الفجر؛ بتلات بيضاء آسرة ممزوجة بزهر البرتقال والعسل الأبيض وخشب الصندل.',
    category: 'WOMEN',
    concentration: 'Eau de Parfum',
    volumeMl: 100,
    topNotesEn: 'Orange Blossom, Peach Skin, Bergamot',
    topNotesAr: 'زهر البرتقال، خوخ ناعم، برغموت',
    heartNotesEn: 'Egyptian Jasmine Absolute, Tuberose, Ylang-Ylang',
    heartNotesAr: 'خلاصة الياسمين المصري، مسك الروم، إيلانغ إيلانغ',
    baseNotesEn: 'White Honey, Mysore Sandalwood, Soft Musk',
    baseNotesAr: 'عسل أبيض، خشب الصندل، مسك ناعم',
    imageUrls: JSON.stringify(['/assets/products/jasmine-al-qahira.jpg']),
    price: 1520,
    originalPrice: 1750,
    stock: 19,
    featured: false,
    sortOrder: 10,
  },
  {
    titleEn: 'Tobacco & Dark Cacao',
    titleAr: 'توباكو آند دارك كاكاو',
    slug: 'tobacco-dark-cacao',
    subtitleEn: 'Cured Tobacco Leaf, Roasted Cacao & Spiced Rum',
    subtitleAr: 'أوراق التبغ المعتّق مع الكاكاو المحمّص والتوابل',
    descriptionEn:
      'Rich honeyed tobacco leaf folded into bitter roasted cacao nibs, dried dates, and aged oak barrels. Deep, smooth, and unforgettable.',
    descriptionAr:
      'أوراق التبغ المعتّق الممزوجة بحبوب الكاكاو الداكن والتمر المجفف وخشب البلوط، عطر شتوي ومسائي عميق لا يُقاوم.',
    category: 'MEN',
    concentration: 'Extrait de Parfum',
    volumeMl: 100,
    topNotesEn: 'Cinnamon Leaf, Ginger, Dried Dates',
    topNotesAr: 'أوراق القرفة، زنجبيل، تمر مجفف',
    heartNotesEn: 'Cured Tobacco Leaf, Dark Cacao, Tonka Bean',
    heartNotesAr: 'أوراق التبغ، كاكاو داكن، تونكا',
    baseNotesEn: 'Oakwood, Benzoin, Dark Patchouli',
    baseNotesAr: 'خشب البلوط، جاوي، باتشولي داكن',
    imageUrls: JSON.stringify(['/assets/products/tobacco-cacao.jpg']),
    price: 1690,
    originalPrice: 1900,
    stock: 14,
    featured: false,
    sortOrder: 11,
  },
  {
    titleEn: 'Oud & Rose Discovery Set',
    titleAr: 'مجموعة اكتشاف العود والورد',
    slug: 'oud-rose-discovery-set',
    subtitleEn: 'Five 10ml Atelier Vials for Connoisseurs',
    subtitleAr: 'خمس قوارير بحجم 10 مل لتجربة أبرز عطور الدار',
    descriptionEn:
      'Experience five signature Areeq creations before choosing your full 100ml flacon: Oud Malaki, Amber Sultan, Velvet Rose Noir, Saffron Leather, and Musk Al Layl.',
    descriptionAr:
      'اكتشف خمسة من أشهر إبداعات عريق في قوارير أنيقة بحجم 10 مل قبل اختيار زجاجتك الكاملة: عود ملكي، عنبر السلطان، فيلفيت روز، سافرون ليذر ومسك الليل.',
    category: 'GIFT_SETS',
    concentration: 'Extrait Discovery Set',
    volumeMl: 50,
    topNotesEn: 'Curated Five-Fragrance Wardrobe',
    topNotesAr: 'مجموعة مختارة من خمسة عطور فاخرة',
    heartNotesEn: 'Oud, Amber, Damask Rose, Leather & Musk',
    heartNotesAr: 'عود، عنبر، ورد دمشقي، جلد ومسك',
    baseNotesEn: 'High-Concentration Extrait Oils',
    baseNotesAr: 'زيوت عطرية عالية التركيز والثبات',
    imageUrls: JSON.stringify(['/assets/products/discovery-set-vials.jpg']),
    price: 980,
    originalPrice: 1150,
    stock: 35,
    featured: false,
    sortOrder: 12,
  },
];

const DEFAULT_SETTINGS_RECORDS = [
  { key: 'store_name_en', value: 'AREEQ Perfumes', description: 'Store English Name' },
  { key: 'store_name_ar', value: 'عريق للعطور', description: 'Store Arabic Name' },
  {
    key: 'instapay_accounts',
    value: JSON.stringify([
      {
        title: 'حساب إنستا باي الرئيسي — Main InstaPay',
        address: 'areeqperfumes@instapay',
        holderName: 'Areeq Perfumes',
      },
    ]),
    description: 'InstaPay payment accounts list',
  },
  {
    key: 'vodafone_cash_numbers',
    value: JSON.stringify([
      {
        title: 'محفظة فودافون كاش — Vodafone Cash',
        number: '01000000000',
        holderName: 'Areeq Perfumes',
      },
    ]),
    description: 'Vodafone Cash wallet numbers list',
  },
  { key: 'cod_enabled', value: 'true', description: 'Allow Cash on Delivery' },
  { key: 'shipping_fee', value: '75', description: 'Standard shipping fee (EGP)' },
  {
    key: 'free_shipping_threshold',
    value: '2500',
    description: 'Order subtotal for free shipping (EGP)',
  },
  { key: 'support_phone', value: '+20 100 000 0000', description: 'Customer support phone' },
  { key: 'support_whatsapp', value: '+201000000000', description: 'Official WhatsApp number' },
  {
    key: 'facebook_url',
    value: 'https://www.facebook.com/profile.php?id=61597046707631',
    description: 'Official Areeq Facebook Page',
  },
  {
    key: 'instagram_url',
    value: 'https://www.instagram.com/areeq__perfumes?jplx=cGJ0dHJtaHM4Njkw',
    description: 'Official Areeq Instagram Page',
  },
  { key: 'store_address_en', value: 'Cairo, Egypt', description: 'Store address (EN)' },
  { key: 'store_address_ar', value: 'القاهرة، مصر', description: 'Store address (AR)' },
  {
    key: 'announcement_en',
    value: 'Complimentary delivery across Egypt on orders above 2,500 EGP',
    description: 'Top announcement text (EN)',
  },
  {
    key: 'announcement_ar',
    value: 'توصيل مجاني لجميع المحافظات للطلبات فوق 2,500 جنيه',
    description: 'Top announcement text (AR)',
  },
];

async function main() {
  console.log('Seeding Areeq Perfumes database...');

  // 1. Seed default Super Admin (idempotent)
  const adminUsername = process.env.ADMIN_DEFAULT_USERNAME || 'areeq_admin';
  const adminName = process.env.ADMIN_DEFAULT_NAME || 'Areeq Administrator';
  const adminEmail = (process.env.ADMIN_DEFAULT_EMAIL || 'admin@areeqperfumes.com').toLowerCase();
  const adminPassword = process.env.ADMIN_DEFAULT_PASSWORD || 'Areeq@2026!';

  const existingAdmin = await prisma.user.findFirst({
    where: { OR: [{ username: adminUsername }, { email: adminEmail }] },
  });

  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    await prisma.user.create({
      data: {
        username: adminUsername,
        email: adminEmail,
        name: adminName,
        passwordHash,
        role: 'SUPER_ADMIN',
        permissions: JSON.stringify(['products', 'orders', 'settings', 'admins']),
        provider: 'credentials',
      },
    });
    console.log(`Created Super Admin: ${adminUsername} (${adminEmail})`);
  } else {
    console.log(`Super Admin already exists: ${existingAdmin.username}`);
  }

  // 2. Seed default settings (do not overwrite existing admin-edited values)
  for (const setting of DEFAULT_SETTINGS_RECORDS) {
    const existing = await prisma.setting.findUnique({ where: { key: setting.key } });
    if (!existing) {
      await prisma.setting.create({ data: setting });
    }
  }
  console.log('Verified default store settings (WhatsApp, InstaPay, Facebook, Instagram).');

  // 3. Seed products only if catalog is empty (never clobber admin catalog edits)
  const productCount = await prisma.product.count();
  if (productCount === 0) {
    for (const prod of SEED_PRODUCTS) {
      await prisma.product.create({ data: prod });
    }
    console.log(`Seeded ${SEED_PRODUCTS.length} luxury Areeq perfumes.`);
  } else {
    console.log(`Catalog already contains ${productCount} perfumes — skipping product seed.`);
  }

  console.log('Areeq Perfumes seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
