import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AdsService } from './ads.service';
import { CreateAdDto, UpdateAdDto, FilterAdsDto } from './dto/ads.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('ads')
export class AdsController {
  constructor(private readonly adsService: AdsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @CurrentUser() user: any,
    @Body() createAdDto: CreateAdDto,
  ) {
    return this.adsService.create(user.id, createAdDto);
  }

  @Get()
  async findAll(
    @CurrentUser() user: any,
    @Query() filters: FilterAdsDto,
  ) {
    return this.adsService.findAll(user.id, filters);
  }

  @Get('stats')
  async getStats(@CurrentUser() user: any) {
    return this.adsService.getStats(user.id);
  }

  @Get(':id')
  async findOne(
    @CurrentUser() user: any,
    @Param('id') id: string,
  ) {
    return this.adsService.findOne(id, user.id);
  }

  @Patch(':id')
  async update(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body() updateAdDto: UpdateAdDto,
  ) {
    return this.adsService.update(id, user.id, updateAdDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async remove(
    @CurrentUser() user: any,
    @Param('id') id: string,
  ) {
    return this.adsService.remove(id, user.id);
  }
}