import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { CreateStoreDto } from './dto/create-store.dto';

@Injectable()
export class StoresService {
  private readonly prisma: PrismaClient;

  constructor() {
    this.prisma = new PrismaClient();
  }

  /**
   * Create a new store for the authenticated merchant.
   * Generates a unique slug and subdomain from the store name.
   */
  async createStore(merchantId: string, dto: CreateStoreDto) {
    // A merchant can only have one store.
    const existing = await this.prisma.store.findUnique({
      where: { merchantId },
    });
    if (existing) {
      throw new ConflictException('You already have a store');
    }

    const slug = this.slugify(dto.name);
    const subdomain = slug;

    // Ensure slug/subdomain uniqueness by appending a short suffix if needed.
    const { slug: uniqueSlug, subdomain: uniqueSubdomain } =
      await this.ensureUnique(slug, subdomain);

    const store = await this.prisma.store.create({
      data: {
        merchantId,
        name: dto.name,
        slug: uniqueSlug,
        subdomain: uniqueSubdomain,
        defaultLanguage: dto.defaultLanguage,
      },
    });

    return { store };
  }

  /**
   * Get the store belonging to the authenticated merchant.
   * Throws NotFoundException if the merchant has no store yet.
   */
  async getStoreByMerchant(merchantId: string) {
    const store = await this.prisma.store.findUnique({
      where: { merchantId },
      include: {
        _count: {
          select: {
            products: true,
            orders: true,
            categories: true,
            customers: true,
          },
        },
      },
    });

    if (!store) {
      throw new NotFoundException('Store not found');
    }

    return { store };
  }

  /**
   * Update store settings (logo, favicon, brand colors, language).
   */
  async updateStore(merchantId: string, data: {
    name?: string;
    logo?: string;
    favicon?: string;
    brandColors?: { primary?: string; secondary?: string };
    defaultLanguage?: string;
  }) {
    const store = await this.prisma.store.findUnique({
      where: { merchantId },
    });
    if (!store) {
      throw new NotFoundException('Store not found');
    }

    const updated = await this.prisma.store.update({
      where: { id: store.id },
      data: {
        ...(data.name ? { name: data.name } : {}),
        ...(data.logo !== undefined ? { logo: data.logo } : {}),
        ...(data.favicon !== undefined ? { favicon: data.favicon } : {}),
        ...(data.brandColors ? { brandColors: data.brandColors } : {}),
        ...(data.defaultLanguage ? { defaultLanguage: data.defaultLanguage } : {}),
      },
    });

    return { store: updated };
  }

  // --- Helpers ---

  private slugify(input: string): string {
    return input
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  private async ensureUnique(slug: string, subdomain: string) {
    let candidateSlug = slug;
    let candidateSubdomain = subdomain;
    let suffix = 1;

    // Loop until we find a unique slug/subdomain pair.
    // eslint-disable-next-line no-constant-condition
    while (true) {
      const existing = await this.prisma.store.findFirst({
        where: {
          OR: [{ slug: candidateSlug }, { subdomain: candidateSubdomain }],
        },
      });

      if (!existing) {
        return { slug: candidateSlug, subdomain: candidateSubdomain };
      }

      suffix += 1;
      candidateSlug = `${slug}-${suffix}`;
      candidateSubdomain = `${subdomain}-${suffix}`;
    }
  }
}
