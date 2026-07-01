import {
  Controller,
  Get,
  Delete,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AdminReviewsService } from './reviews.service';
import { AdminReviewQueryDto } from './dto/review-query.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';

@ApiTags('Admin - Reviews')
@ApiBearerAuth()
@Controller('admin/reviews')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN' as any)
export class AdminReviewsController {
  constructor(private readonly reviewsService: AdminReviewsService) {}

  @Get()
  @ApiOperation({ summary: 'List all reviews with filters' })
  findAll(@Query() query: AdminReviewQueryDto) {
    return this.reviewsService.findAll(query);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a review (moderation)' })
  remove(@Param('id') id: string) {
    return this.reviewsService.remove(id);
  }
}
