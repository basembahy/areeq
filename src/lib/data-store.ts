import { prisma } from './prisma';
import {
  Product,
  Order,
  SystemSettings,
  CategoryType,
  Role,
  PaymentMethod,
  PaymentStatus,
  OrderStatus,
} from './types';
import { hashPassword } from './auth';

export const DEFAULT_SETTINGS: SystemSettings = {
  store_name_en: 'AREEQ Perfumes',
  store_name_ar: 'عريق للعطور',
  instapay_accounts: [
    {
      title: 'حساب إنستا باي الرئيسي — Main InstaPay',
      address: 'areeqperfumes@instapay',
      holderName: 'Areeq Perfumes',
    },
  ],
  vodafone_cash_numbers: [
    {
      title: 'محفظة فودافون كاش — Vodafone Cash',
      number: '01000000000',
      holderName: 'Areeq Perfumes',
    },
  ],
  cod_enabled: true,
  shipping_fee: 75,
  free_shipping_threshold: 2500,
  support_phone: '+20 100 000 0000',
  support_whatsapp: '+201000000000',
  facebook_url: 'https://www.facebook.com/profile.php?id=61597046707631',
  instagram_url: 'https://www.instagram.com/areeq__perfumes?jplx=cGJ0dHJtaHM4Njkw',
  store_address_en: 'Cairo, Egypt',
  store_address_ar: 'القاهرة، مصر',
  announcement_en: 'Complimentary delivery across Egypt on orders above 2,500 EGP',
  announcement_ar: 'توصيل مجاني لجميع المحافظات للطلبات فوق 2,500 جنيه',
};

function parseJsonSafe<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function parseProduct(p: any): Product {
  const images = parseJsonSafe<string[]>(p.imageUrls, []);
  return {
    id: p.id,
    titleEn: p.titleEn,
    titleAr: p.titleAr,
    slug: p.slug,
    subtitleEn: p.subtitleEn || undefined,
    subtitleAr: p.subtitleAr || undefined,
    descriptionEn: p.descriptionEn,
    descriptionAr: p.descriptionAr,
    category: p.category as CategoryType,
    concentration: p.concentration || 'Extrait de Parfum',
    volumeMl: p.volumeMl ?? 100,
    topNotesEn: p.topNotesEn || '',
    topNotesAr: p.topNotesAr || '',
    heartNotesEn: p.heartNotesEn || '',
    heartNotesAr: p.heartNotesAr || '',
    baseNotesEn: p.baseNotesEn || '',
    baseNotesAr: p.baseNotesAr || '',
    imageUrls: images.length > 0 ? images : ['/assets/products/oud-malaki.jpg'],
    price: Number(p.price) || 0,
    originalPrice: p.originalPrice != null ? Number(p.originalPrice) : undefined,
    stock: Number(p.stock) || 0,
    featured: Boolean(p.featured),
    isAvailable: Boolean(p.isAvailable),
    sortOrder: p.sortOrder ?? 0,
    createdAt: p.createdAt instanceof Date ? p.createdAt.toISOString() : String(p.createdAt),
    updatedAt: p.updatedAt instanceof Date ? p.updatedAt.toISOString() : String(p.updatedAt),
  };
}

function mapOrder(o: any): Order {
  return {
    id: o.id,
    orderNumber: o.orderNumber,
    userId: o.userId || undefined,
    customerName: o.customerName,
    customerEmail: o.customerEmail,
    customerPhone: o.customerPhone,
    shippingAddress: o.shippingAddress || '',
    shippingCity: o.shippingCity || 'Cairo',
    notes: o.notes || undefined,
    subtotalAmount: Number(o.subtotalAmount) || 0,
    shippingFee: Number(o.shippingFee) || 0,
    totalAmount: Number(o.totalAmount) || 0,
    paymentMethod: o.paymentMethod as PaymentMethod,
    paymentAccountUsed: o.paymentAccountUsed || undefined,
    paymentStatus: o.paymentStatus as PaymentStatus,
    paymentProofImage: o.paymentProofImage || undefined,
    paymentSenderPhoneOrAccount: o.paymentSenderPhoneOrAccount || undefined,
    adminNote: o.adminNote || undefined,
    status: o.status as OrderStatus,
    createdAt: o.createdAt instanceof Date ? o.createdAt.toISOString() : String(o.createdAt),
    updatedAt: o.updatedAt instanceof Date ? o.updatedAt.toISOString() : String(o.updatedAt),
    items: (o.items || []).map((i: any) => ({
      id: i.id,
      orderId: i.orderId,
      productId: i.productId || undefined,
      productTitle: i.productTitle,
      category: i.category,
      volumeMl: i.volumeMl ?? 100,
      unitPrice: Number(i.unitPrice) || 0,
      quantity: Number(i.quantity) || 1,
    })),
  };
}

export const DataStore = {
  // ---------------- PRODUCTS ----------------
  async getProductsPaginated(params: {
    page?: number;
    pageSize?: number;
    category?: string;
    search?: string;
    sort?: string;
    featured?: boolean;
    includeUnavailable?: boolean;
  }): Promise<{
    products: Product[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  }> {
    const page = Math.max(1, Number(params.page) || 1);
    const pageSize = Math.min(48, Math.max(1, Number(params.pageSize) || 8));

    const where: any = {};
    if (!params.includeUnavailable) {
      where.isAvailable = true;
    }
    if (params.category && params.category !== 'ALL') {
      where.category = params.category;
    }
    if (params.featured !== undefined) {
      where.featured = params.featured;
    }
    if (params.search && params.search.trim()) {
      const q = params.search.trim();
      where.OR = [
        { titleEn: { contains: q } },
        { titleAr: { contains: q } },
        { descriptionEn: { contains: q } },
        { descriptionAr: { contains: q } },
        { topNotesEn: { contains: q } },
        { heartNotesEn: { contains: q } },
        { baseNotesEn: { contains: q } },
        { topNotesAr: { contains: q } },
        { heartNotesAr: { contains: q } },
        { baseNotesAr: { contains: q } },
      ];
    }

    let orderBy: any[] = [{ sortOrder: 'asc' }, { createdAt: 'desc' }];
    if (params.sort === 'price_asc') orderBy = [{ price: 'asc' }];
    else if (params.sort === 'price_desc') orderBy = [{ price: 'desc' }];
    else if (params.sort === 'newest') orderBy = [{ createdAt: 'desc' }];

    const [total, items] = await Promise.all([
      prisma.product.count({ where }),
      prisma.product.findMany({
        where,
        orderBy,
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
    ]);

    return {
      products: items.map(parseProduct),
      total,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
    };
  },

  async getProductBySlug(slug: string): Promise<Product | null> {
    const item = await prisma.product.findUnique({ where: { slug } });
    return item ? parseProduct(item) : null;
  },

  async getProductById(id: string): Promise<Product | null> {
    const item = await prisma.product.findUnique({ where: { id } });
    return item ? parseProduct(item) : null;
  },

  async saveProduct(data: any): Promise<Product> {
    const baseSlug = (data.slug || data.titleEn || 'perfume')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');
    const uniqueSlug = data.slug
      ? baseSlug
      : `${baseSlug}-${Math.floor(100 + Math.random() * 900)}`;

    const imageUrls = Array.isArray(data.imageUrls)
      ? JSON.stringify(data.imageUrls)
      : typeof data.imageUrls === 'string'
        ? data.imageUrls
        : '[]';

    const payload = {
      titleEn: String(data.titleEn || '').trim(),
      titleAr: String(data.titleAr || data.titleEn || '').trim(),
      subtitleEn: data.subtitleEn ? String(data.subtitleEn).trim() : null,
      subtitleAr: data.subtitleAr ? String(data.subtitleAr).trim() : null,
      descriptionEn: String(data.descriptionEn || '').trim(),
      descriptionAr: String(data.descriptionAr || '').trim(),
      category: String(data.category || 'UNISEX'),
      concentration: String(data.concentration || 'Extrait de Parfum'),
      volumeMl: Math.max(5, Number(data.volumeMl) || 100),
      topNotesEn: String(data.topNotesEn || ''),
      topNotesAr: String(data.topNotesAr || ''),
      heartNotesEn: String(data.heartNotesEn || ''),
      heartNotesAr: String(data.heartNotesAr || ''),
      baseNotesEn: String(data.baseNotesEn || ''),
      baseNotesAr: String(data.baseNotesAr || ''),
      imageUrls,
      price: Math.max(0, Number(data.price) || 0),
      originalPrice:
        data.originalPrice !== undefined &&
        data.originalPrice !== null &&
        data.originalPrice !== '' &&
        Number(data.originalPrice) > 0
          ? Number(data.originalPrice)
          : null,
      stock: Math.max(0, Number(data.stock) || 0),
      featured: Boolean(data.featured),
      isAvailable: data.isAvailable !== undefined ? Boolean(data.isAvailable) : true,
      sortOrder: Number(data.sortOrder) || 0,
    };

    const saved = data.id
      ? await prisma.product.update({
          where: { id: data.id },
          data: payload,
        })
      : await prisma.product.create({
          data: { ...payload, slug: uniqueSlug },
        });

    return parseProduct(saved);
  },

  async deleteProduct(id: string): Promise<boolean> {
    try {
      await prisma.product.delete({ where: { id } });
      return true;
    } catch {
      return false;
    }
  },

  // ---------------- ORDERS ----------------
  async getOrders(filter?: {
    userId?: string;
    page?: number;
    pageSize?: number;
    search?: string;
    paymentStatus?: string;
    status?: string;
  }): Promise<{
    orders: Order[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  }> {
    const page = Math.max(1, Number(filter?.page) || 1);
    const pageSize = Math.min(50, Math.max(1, Number(filter?.pageSize) || 15));

    const where: any = {};
    if (filter?.userId) where.userId = filter.userId;
    if (filter?.paymentStatus && filter.paymentStatus !== 'ALL') {
      where.paymentStatus = filter.paymentStatus;
    }
    if (filter?.status && filter.status !== 'ALL') {
      where.status = filter.status;
    }
    if (filter?.search && filter.search.trim()) {
      const q = filter.search.trim();
      where.OR = [
        { orderNumber: { contains: q } },
        { customerName: { contains: q } },
        { customerPhone: { contains: q } },
        { customerEmail: { contains: q } },
      ];
    }

    const [total, items] = await Promise.all([
      prisma.order.count({ where }),
      prisma.order.findMany({
        where,
        include: { items: true },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
    ]);

    return {
      orders: items.map(mapOrder),
      total,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
    };
  },

  async getOrderByIdOrNumber(idOrNumber: string): Promise<Order | null> {
    const o = await prisma.order.findFirst({
      where: {
        OR: [{ id: idOrNumber }, { orderNumber: idOrNumber }],
      },
      include: { items: true },
    });
    return o ? mapOrder(o) : null;
  },

  async createOrder(data: {
    customerName: string;
    customerEmail?: string;
    customerPhone: string;
    shippingAddress: string;
    shippingCity: string;
    notes?: string;
    userId?: string;
    paymentMethod: PaymentMethod;
    paymentAccountUsed?: string;
    items: Array<{ productId: string; quantity: number }>;
  }): Promise<Order> {
    // Re-calculate prices server-side from database for integrity
    const productIds = data.items.map((i) => i.productId);
    const dbProducts = await prisma.product.findMany({
      where: { id: { in: productIds } },
    });
    const productMap = new Map(dbProducts.map((p) => [p.id, p]));

    const resolvedItems: Array<{
      productId: string;
      productTitle: string;
      category: string;
      volumeMl: number;
      unitPrice: number;
      quantity: number;
    }> = [];

    let subtotalAmount = 0;
    for (const item of data.items) {
      const prod = productMap.get(item.productId);
      if (!prod || !prod.isAvailable) {
        throw new Error('One or more selected perfumes are no longer available.');
      }
      const qty = Math.max(1, Math.min(20, Math.floor(Number(item.quantity) || 1)));
      if (prod.stock < qty) {
        throw new Error(`Insufficient stock for ${prod.titleEn}.`);
      }
      resolvedItems.push({
        productId: prod.id,
        productTitle: `${prod.titleEn} / ${prod.titleAr}`,
        category: prod.category,
        volumeMl: prod.volumeMl,
        unitPrice: prod.price,
        quantity: qty,
      });
      subtotalAmount += prod.price * qty;
    }

    const settings = await this.getSettings();
    const shippingFee =
      subtotalAmount >= settings.free_shipping_threshold ? 0 : settings.shipping_fee;
    const totalAmount = subtotalAmount + shippingFee;

    const year = new Date().getFullYear();
    const rand = Math.floor(10000 + Math.random() * 90000);
    const orderNumber = `ARQ-${year}-${rand}`;

    const initialPaymentStatus =
      data.paymentMethod === 'COD' ? 'APPROVED' : 'PENDING_PAYMENT';

    const created = await prisma.$transaction(async (tx) => {
      for (const item of resolvedItems) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }

      return tx.order.create({
        data: {
          orderNumber,
          userId: data.userId || null,
          customerName: data.customerName.trim(),
          customerEmail: (data.customerEmail || 'guest@areeqperfumes.com').trim(),
          customerPhone: data.customerPhone.trim(),
          shippingAddress: data.shippingAddress.trim(),
          shippingCity: data.shippingCity.trim() || 'Cairo',
          notes: data.notes?.trim() || null,
          subtotalAmount,
          shippingFee,
          totalAmount,
          paymentMethod: data.paymentMethod,
          paymentAccountUsed: data.paymentAccountUsed || null,
          paymentStatus: initialPaymentStatus,
          status: 'PENDING',
          items: {
            create: resolvedItems,
          },
        },
        include: { items: true },
      });
    });

    return mapOrder(created);
  },

  async updateOrderPaymentProof(
    orderId: string,
    proofImageUrl: string,
    senderNote?: string
  ): Promise<Order | null> {
    const existing = await prisma.order.findFirst({
      where: { OR: [{ id: orderId }, { orderNumber: orderId }] },
    });
    if (!existing) return null;

    const updated = await prisma.order.update({
      where: { id: existing.id },
      data: {
        paymentProofImage: proofImageUrl,
        paymentStatus: 'PAYMENT_SUBMITTED',
        paymentSenderPhoneOrAccount: senderNote?.trim() || null,
      },
      include: { items: true },
    });
    return mapOrder(updated);
  },

  async updateOrderAdmin(
    orderId: string,
    data: {
      paymentStatus?: PaymentStatus;
      status?: OrderStatus;
      adminNote?: string;
    }
  ): Promise<Order | null> {
    const existing = await prisma.order.findFirst({
      where: { OR: [{ id: orderId }, { orderNumber: orderId }] },
    });
    if (!existing) return null;

    const updated = await prisma.order.update({
      where: { id: existing.id },
      data: {
        paymentStatus: data.paymentStatus ?? existing.paymentStatus,
        status: data.status ?? existing.status,
        adminNote: data.adminNote !== undefined ? data.adminNote : existing.adminNote,
      },
      include: { items: true },
    });
    return mapOrder(updated);
  },

  // ---------------- SETTINGS ----------------
  async getSettings(): Promise<SystemSettings> {
    const rows = await prisma.setting.findMany();
    const map: Record<string, string> = {};
    for (const r of rows) {
      map[r.key] = r.value;
    }

    return {
      store_name_en: map.store_name_en || DEFAULT_SETTINGS.store_name_en,
      store_name_ar: map.store_name_ar || DEFAULT_SETTINGS.store_name_ar,
      instapay_accounts: parseJsonSafe(
        map.instapay_accounts,
        DEFAULT_SETTINGS.instapay_accounts
      ),
      vodafone_cash_numbers: parseJsonSafe(
        map.vodafone_cash_numbers,
        DEFAULT_SETTINGS.vodafone_cash_numbers
      ),
      cod_enabled:
        map.cod_enabled !== undefined
          ? map.cod_enabled === 'true'
          : DEFAULT_SETTINGS.cod_enabled,
      shipping_fee:
        map.shipping_fee !== undefined
          ? Number(map.shipping_fee)
          : DEFAULT_SETTINGS.shipping_fee,
      free_shipping_threshold:
        map.free_shipping_threshold !== undefined
          ? Number(map.free_shipping_threshold)
          : DEFAULT_SETTINGS.free_shipping_threshold,
      support_phone: map.support_phone || DEFAULT_SETTINGS.support_phone,
      support_whatsapp: map.support_whatsapp || DEFAULT_SETTINGS.support_whatsapp,
      facebook_url:
        map.facebook_url !== undefined ? map.facebook_url : DEFAULT_SETTINGS.facebook_url,
      instagram_url:
        map.instagram_url !== undefined ? map.instagram_url : DEFAULT_SETTINGS.instagram_url,
      store_address_en: map.store_address_en || DEFAULT_SETTINGS.store_address_en,
      store_address_ar: map.store_address_ar || DEFAULT_SETTINGS.store_address_ar,
      announcement_en:
        map.announcement_en !== undefined
          ? map.announcement_en
          : DEFAULT_SETTINGS.announcement_en,
      announcement_ar:
        map.announcement_ar !== undefined
          ? map.announcement_ar
          : DEFAULT_SETTINGS.announcement_ar,
    };
  },

  async updateSettings(input: Partial<SystemSettings>): Promise<SystemSettings> {
    const entries: Array<[string, string]> = [];
    for (const [key, val] of Object.entries(input)) {
      if (val === undefined) continue;
      const serialized =
        typeof val === 'string' ? val : JSON.stringify(val);
      entries.push([key, serialized]);
    }

    await prisma.$transaction(
      entries.map(([key, value]) =>
        prisma.setting.upsert({
          where: { key },
          update: { value },
          create: { key, value },
        })
      )
    );

    return this.getSettings();
  },

  // ---------------- USERS & ADMINS ----------------
  async getUserByIdentifier(identifier: string) {
    const trimmed = identifier.trim();
    const lower = trimmed.toLowerCase();
    return prisma.user.findFirst({
      where: {
        OR: [{ username: trimmed }, { username: lower }, { email: lower }],
      },
    });
  },

  async getUserById(id: string) {
    return prisma.user.findUnique({ where: { id } });
  },

  async upsertOAuthUser(data: {
    email: string;
    name: string;
    provider: string;
    providerId: string;
    image?: string;
  }) {
    const email = data.email.toLowerCase().trim();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return prisma.user.update({
        where: { id: existing.id },
        data: {
          name: existing.name || data.name,
          image: data.image || existing.image,
          provider: existing.provider === 'credentials' ? existing.provider : data.provider,
          providerId: existing.providerId || data.providerId,
        },
      });
    }

    const baseUsername = email
      .split('@')[0]
      .replace(/[^a-zA-Z0-9_]/g, '')
      .slice(0, 18) || 'user';
    const username = `${baseUsername}_${Math.floor(1000 + Math.random() * 9000)}`;
    const randomHash = await hashPassword(`oauth_${Date.now()}_${Math.random()}`);

    return prisma.user.create({
      data: {
        username,
        email,
        passwordHash: randomHash,
        name: data.name || baseUsername,
        image: data.image || null,
        provider: data.provider,
        providerId: data.providerId,
        role: 'USER',
        permissions: '[]',
      },
    });
  },

  async createUser(data: {
    username: string;
    email: string;
    password: string;
    name: string;
    phone?: string;
    role?: Role;
    permissions?: string[];
  }) {
    const passwordHash = await hashPassword(data.password);
    return prisma.user.create({
      data: {
        username: data.username.trim(),
        email: data.email.toLowerCase().trim(),
        passwordHash,
        name: data.name.trim(),
        phone: data.phone?.trim() || null,
        role: data.role || 'USER',
        permissions: JSON.stringify(data.permissions || []),
        provider: 'credentials',
      },
    });
  },

  async getAllUsers() {
    const users = await prisma.user.findMany({
      orderBy: [{ role: 'asc' }, { createdAt: 'desc' }],
      select: {
        id: true,
        username: true,
        email: true,
        name: true,
        phone: true,
        image: true,
        provider: true,
        role: true,
        permissions: true,
        createdAt: true,
        _count: { select: { orders: true } },
      },
    });
    return users.map((u) => ({
      ...u,
      permissions: parseJsonSafe<string[]>(u.permissions, []),
      ordersCount: u._count.orders,
      createdAt: u.createdAt.toISOString(),
    }));
  },

  async updateUserAdmin(
    id: string,
    data: {
      username?: string;
      name?: string;
      email?: string;
      password?: string;
      phone?: string;
      role?: Role;
      permissions?: string[];
    }
  ) {
    const updateData: any = {};
    if (data.username !== undefined && data.username.trim()) {
      updateData.username = data.username.trim();
    }
    if (data.name !== undefined && data.name.trim()) {
      updateData.name = data.name.trim();
    }
    if (data.email !== undefined && data.email.trim()) {
      updateData.email = data.email.toLowerCase().trim();
    }
    if (data.phone !== undefined) {
      updateData.phone = data.phone.trim() || null;
    }
    if (data.role !== undefined) {
      updateData.role = data.role;
    }
    if (data.permissions !== undefined) {
      updateData.permissions = JSON.stringify(data.permissions);
    }
    if (data.password && data.password.trim().length >= 6) {
      updateData.passwordHash = await hashPassword(data.password.trim());
    }

    const updated = await prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        username: true,
        email: true,
        name: true,
        phone: true,
        image: true,
        provider: true,
        role: true,
        permissions: true,
        createdAt: true,
      },
    });

    return {
      ...updated,
      permissions: parseJsonSafe<string[]>(updated.permissions, []),
      createdAt: updated.createdAt.toISOString(),
    };
  },

  async deleteUser(id: string) {
    await prisma.user.delete({ where: { id } });
    return true;
  },

  // ---------------- ANALYTICS ----------------
  async getDashboardStats() {
    const [totalProducts, totalOrders, totalUsers, revenueAgg, pendingPayments] =
      await Promise.all([
        prisma.product.count(),
        prisma.order.count(),
        prisma.user.count(),
        prisma.order.aggregate({
          where: { status: { not: 'CANCELLED' } },
          _sum: { totalAmount: true },
        }),
        prisma.order.count({
          where: {
            paymentStatus: { in: ['PENDING_PAYMENT', 'PAYMENT_SUBMITTED'] },
            status: { not: 'CANCELLED' },
          },
        }),
      ]);

    return {
      totalProducts,
      totalOrders,
      totalUsers,
      totalRevenue: revenueAgg._sum.totalAmount || 0,
      pendingPayments,
    };
  },
};
