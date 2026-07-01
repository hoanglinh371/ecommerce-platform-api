import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AdminVouchersService } from './vouchers.service';
import { AdminVoucherQueryDto } from './dto/voucher-query.dto';
import { CreateVoucherDto } from './dto/create-voucher.dto';
import { UpdateVoucherDto } from './dto/update-voucher.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';

@ApiTags('Admin - Vouchers')
@ApiBearerAuth()
@Controller('admin/vouchers')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN' as any)
export class AdminVouchersController {
  constructor(private readonly vouchersService: AdminVouchersService) {}

  @Get()
  @ApiOperation({ summary: 'List all vouchers' })
  findAll(@Query() query: AdminVoucherQueryDto) {
    return this.vouchersService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get voucher detail with usage history' })
  findOne(@Param('id') id: string) {
    return this.vouchersService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a voucher' })
  create(@Body() dto: CreateVoucherDto) {
    return this.vouchersService.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a voucher' })
  update(@Param('id') id: string, @Body() dto: UpdateVoucherDto) {
    return this.vouchersService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a voucher' })
  remove(@Param('id') id: string) {
    return this.vouchersService.remove(id);
  }
}
