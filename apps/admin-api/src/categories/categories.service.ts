import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

export interface CreateCategoryDto {
  name: string;
  parentId?: string;
}

@Injectable()
export class CategoriesService {
  private readonly prisma: PrismaClient;

  constructor() {
    this.prisma = new PrismaClient();
  }

  /**
   * Resolve the store id for a merchant. Throws if the merchant has no store.
   */
  private async getStoreId(merchantId: string): Promise<string> {
    const store = await this.prisma.store.findUnique({
      where: { merchantId },
      select: { id: true },
    });
    if (!store) {
      throw new NotFoundException('Store not found. Create a store first.');
    }
    return store.id;
  }

  /**
   * Create a new category for the merchant's store.
   */
  async createCategory(merchantId: string, dto: CreateCategoryDto) {
    const storeId = await this.getStoreId(merchantId);

    // Validate parent category (if provided) belongs to this store.
    if (dto.parentId) {
      await this.ensureCategoryBelongsToStore(dto.parentId, storeId);
    }

    const slug = this.slugify(dto.name);

    // Ensure unique slug within the store.
    const uniqueSlug = await this.ensureUniqueSlug(storeId, slug);

    const category = await this.prisma.category.create({
      data: {
        storeId,
        name: dto.name,
        slug: uniqueSlug,
        parentId: dto.parentId,
      },
    });

    return { category };
  }

  /**
   * List all categories for the merchant's store.
   */
  async listCategories(merchantId: string) {
    const storeId = await this.getStoreId(merchantId);

    const categories = await this.prisma.category.findMany({
      where: { storeId },
      include: {
        _count: { select: { products: true } },
        childs: true,
      },
      orderBy: { createdAt: 'asc' },
    });

    return { categories };
  }

  /**
   * Get a single category by id (scoped to the merchant's store).
   */
  async getCategory(merchantId: string, categoryId: string) {
    const storeId = await this.getStoreId(merchantId);

    const category = await this.prisma.category.findFirst({
      where: { id: categoryId, storeId },
      include: {
        _count: { select: { products: true } },
        childs: true,
        products: true,
      },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return { category };
  }

  /**
   * Update a category (scoped to the merchant's store).
   */
  async updateCategory(
    merchantId: string,
    categoryId: string,
    dto: Partial<CreateCategoryDto>,
  ) {
    const storeId = await this.getStoreId(merchantId);

    const existing = await this.prisma.category.findFirst({
      where: { id: categoryId, storeId },
    });
    if (!existing) {
      throw new NotFoundException('Category not found');
    }

    if (dto.parentId) {
      await this.ensureCategoryBelongsToStore(dto.parentId, storeId);
      // Prevent a category from being its own parent.
      if (dto.parentId === categoryId) {
        throw new ConflictException('A category cannot be its own parent');
      }
    }

    const category = await this.prisma.category.update({
      where: { id: categoryId },
      data: {
        ...(dto.name !== undefined ? { name: dto.name } : {}),
        ...(dto.parentId !== undefined ? { parentId: dto.parentId } : {}),
      },
    });

    return { category };
  }

  /**
   * Delete a category (scoped to the merchant's store).
   */
  async deleteCategory(merchantId: string, categoryId: string) {
    const storeId = await this.getStoreId(merchantId);

    const existing = await this.prisma.category.findFirst({
      where: { id: categoryId, storeId },
    });
    if (!existing) {
      throw new NotFoundException('Category not found');
    }

    await this.prisma.category.delete({ where: { id: categoryId } });

    return { success: true };
  }

  // --- Helpers ---

  private async ensureCategoryBelongsToStore(
    categoryId: string,
    storeId: string,
  ) {
    const category = await this.prisma.category.findFirst({
      where: { id: categoryId, storeId },
    });
    if (!category) {
      throw new NotFoundException('Category not found');
    }
  }

  private async ensureUniqueSlug(storeId: string, slug: string) {
    let candidate = slug;
    let suffix = 1;

    // eslint-disable-next-line no-constant-condition
    while (true) {
      const existing = await this.prisma.category.findUnique({
        where: { storeId_slug: { storeId, slug: candidate } },
      });
      if (!existing) {
        return candidate;
      }
      suffix += 1;
      candidate = `${slug}-${suffix}`;
    }
  }

  private slugify(input: string): string {
    return input
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }
}
