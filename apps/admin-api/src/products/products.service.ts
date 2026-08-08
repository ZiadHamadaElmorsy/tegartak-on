import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { CreateProductDto } from './dto/create-product.dto';

@Injectable()
export class ProductsService {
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
   * Create a new product for the merchant's store.
   */
  async createProduct(merchantId: string, dto: CreateProductDto) {
    const storeId = await this.getStoreId(merchantId);

    // Validate that the category (if provided) belongs to this store.
    if (dto.categoryId) {
      await this.ensureCategoryBelongsToStore(dto.categoryId, storeId);
    }

    const images = dto.images ?? [];
    const coverImage = images[0] ?? '';

    const product = await this.prisma.product.create({
      data: {
        storeId,
        name: dto.name,
        description: dto.description,
        price: dto.price,
        categoryId: dto.categoryId,
        coverImage,
        images,
        availability: dto.availability ?? 'IN_STOCK',
      },
      include: { category: true },
    });

    return { product };
  }

  /**
   * List all products for the merchant's store.
   */
  async listProducts(merchantId: string) {
    const storeId = await this.getStoreId(merchantId);

    const products = await this.prisma.product.findMany({
      where: { storeId },
      include: { category: true },
      orderBy: { createdAt: 'desc' },
    });

    return { products };
  }

  /**
   * Get a single product by id (scoped to the merchant's store).
   */
  async getProduct(merchantId: string, productId: string) {
    const storeId = await this.getStoreId(merchantId);

    const product = await this.prisma.product.findFirst({
      where: { id: productId, storeId },
      include: { category: true },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return { product };
  }

  /**
   * Update a product (scoped to the merchant's store).
   */
  async updateProduct(
    merchantId: string,
    productId: string,
    dto: Partial<CreateProductDto>,
  ) {
    const storeId = await this.getStoreId(merchantId);

    const existing = await this.prisma.product.findFirst({
      where: { id: productId, storeId },
    });
    if (!existing) {
      throw new NotFoundException('Product not found');
    }

    if (dto.categoryId) {
      await this.ensureCategoryBelongsToStore(dto.categoryId, storeId);
    }

    // Recompute cover image if images changed.
    const images = dto.images ?? (existing.images as string[] | null) ?? [];
    const coverImage = dto.images ? (dto.images[0] ?? '') : existing.coverImage;

    const product = await this.prisma.product.update({
      where: { id: productId },
      data: {
        ...(dto.name !== undefined ? { name: dto.name } : {}),
        ...(dto.description !== undefined
          ? { description: dto.description }
          : {}),
        ...(dto.price !== undefined ? { price: dto.price } : {}),
        ...(dto.categoryId !== undefined
          ? { categoryId: dto.categoryId }
          : {}),
        ...(dto.images !== undefined ? { images, coverImage } : {}),
        ...(dto.availability !== undefined
          ? { availability: dto.availability }
          : {}),
      },
      include: { category: true },
    });

    return { product };
  }

  /**
   * Delete a product (scoped to the merchant's store).
   */
  async deleteProduct(merchantId: string, productId: string) {
    const storeId = await this.getStoreId(merchantId);

    const existing = await this.prisma.product.findFirst({
      where: { id: productId, storeId },
    });
    if (!existing) {
      throw new NotFoundException('Product not found');
    }

    await this.prisma.product.delete({ where: { id: productId } });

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
}
