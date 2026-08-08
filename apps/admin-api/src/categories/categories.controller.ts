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
import { CategoriesService, CreateCategoryDto } from './categories.service';
import { AuthGuard } from '../auth/guards/auth.guard';
import { User } from '../auth/decorators/user.decorator';

@Controller('categories')
@UseGuards(AuthGuard)
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  /**
   * GET /categories
   * List all categories for the merchant's store.
   */
  @Get()
  list(@User('id') merchantId: string) {
    return this.categoriesService.listCategories(merchantId);
  }

  /**
   * GET /categories/:id
   * Get a single category.
   */
  @Get(':id')
  get(@User('id') merchantId: string, @Param('id') id: string) {
    return this.categoriesService.getCategory(merchantId, id);
  }

  /**
   * POST /categories
   * Create a new category.
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@User('id') merchantId: string, @Body() dto: CreateCategoryDto) {
    return this.categoriesService.createCategory(merchantId, dto);
  }

  /**
   * PATCH /categories/:id
   * Update a category.
   */
  @Patch(':id')
  update(
    @User('id') merchantId: string,
    @Param('id') id: string,
    @Body() dto: Partial<CreateCategoryDto>,
  ) {
    return this.categoriesService.updateCategory(merchantId, id, dto);
  }

  /**
   * DELETE /categories/:id
   * Delete a category.
   */
  @Delete(':id')
  remove(@User('id') merchantId: string, @Param('id') id: string) {
    return this.categoriesService.deleteCategory(merchantId, id);
  }
}
