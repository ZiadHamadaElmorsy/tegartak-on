import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { StoresService } from './stores.service';
import { CreateStoreDto } from './dto/create-store.dto';
import { AuthGuard } from '../auth/guards/auth.guard';
import { User } from '../auth/decorators/user.decorator';

@Controller('stores')
@UseGuards(AuthGuard)
export class StoresController {
  constructor(private readonly storesService: StoresService) {}

  /**
   * GET /stores/me
   * Return the store belonging to the authenticated merchant.
   */
  @Get('me')
  getMyStore(@User('id') merchantId: string) {
    return this.storesService.getStoreByMerchant(merchantId);
  }

  /**
   * POST /stores
   * Create a new store for the authenticated merchant.
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@User('id') merchantId: string, @Body() dto: CreateStoreDto) {
    return this.storesService.createStore(merchantId, dto);
  }

  /**
   * PATCH /stores/me
   * Update store settings (logo, favicon, brand colors, language).
   */
  @Patch('me')
  update(
    @User('id') merchantId: string,
    @Body()
    dto: {
      name?: string;
      logo?: string;
      favicon?: string;
      brandColors?: { primary?: string; secondary?: string };
      defaultLanguage?: string;
    },
  ) {
    return this.storesService.updateStore(merchantId, dto);
  }
}
