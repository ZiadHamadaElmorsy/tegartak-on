import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { AuthGuard } from '../auth/guards/auth.guard';
import { User } from '../auth/decorators/user.decorator';

@Controller('products')
@UseGuards(AuthGuard)
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  /**
   * GET /products
   * List all products for the merchant's store.
   */
  @Get()
  list(@User('id') merchantId: string) {
    return this.productsService.listProducts(merchantId);
  }

  /**
   * GET /products/:id
   * Get a single product.
   */
  @Get(':id')
  get(@User('id') merchantId: string, @Param('id') id: string) {
    return this.productsService.getProduct(merchantId, id);
  }

  /**
   * POST /products
   * Create a new product.
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@User('id') merchantId: string, @Body() dto: CreateProductDto) {
    return this.productsService.createProduct(merchantId, dto);
  }

  /**
   * PATCH /products/:id
   * Update a product.
   */
  @Patch(':id')
  update(
    @User('id') merchantId: string,
    @Param('id') id: string,
    @Body() dto: Partial<CreateProductDto>,
  ) {
    return this.productsService.updateProduct(merchantId, id, dto);
  }

  /**
   * DELETE /products/:id
   * Delete a product.
   */
  @Delete(':id')
  remove(@User('id') merchantId: string, @Param('id') id: string) {
    return this.productsService.deleteProduct(merchantId, id);
  }
}
