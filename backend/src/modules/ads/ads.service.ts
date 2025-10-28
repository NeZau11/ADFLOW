import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateAdDto, UpdateAdDto, FilterAdsDto } from './dto/ads.dto';

@Injectable()
export class AdsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, createAdDto: CreateAdDto) {
    const ad = await this.prisma.ad.create({
      data: {
        ...createAdDto,
        userId,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return ad;
  }

  async findAll(userId: string, filters: FilterAdsDto) {
    const { page = 1, limit = 10, search, category, status, sortBy = 'createdAt', sortOrder = 'desc' } = filters;

    const skip = (page - 1) * limit;

    // Construir filtros dinâmicos
    const where: any = {
      userId, // Apenas anúncios do user autenticado
    };

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (category) {
      where.category = category;
    }

    if (status) {
      where.status = status;
    }

    // Buscar anúncios com paginação
    const [ads, total] = await Promise.all([
      this.prisma.ad.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          [sortBy]: sortOrder,
        },
        include: {
          publications: {
            select: {
              id: true,
              platform: true,
              status: true,
              views: true,
              clicks: true,
              publishedAt: true,
            },
          },
        },
      }),
      this.prisma.ad.count({ where }),
    ]);

    return {
      data: ads,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string, userId: string) {
    const ad = await this.prisma.ad.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        publications: {
          include: {
            ad: false,
          },
        },
      },
    });

    if (!ad) {
      throw new NotFoundException('Anúncio não encontrado');
    }

    // Verificar se o anúncio pertence ao user
    if (ad.userId !== userId) {
      throw new ForbiddenException('Não tens permissão para ver este anúncio');
    }

    return ad;
  }

  async update(id: string, userId: string, updateAdDto: UpdateAdDto) {
    // Verificar se anúncio existe e pertence ao user
    await this.findOne(id, userId);

    const ad = await this.prisma.ad.update({
      where: { id },
      data: updateAdDto,
      include: {
        publications: {
          select: {
            platform: true,
            status: true,
          },
        },
      },
    });

    return ad;
  }

  async remove(id: string, userId: string) {
    // Verificar se anúncio existe e pertence ao user
    await this.findOne(id, userId);

    await this.prisma.ad.delete({
      where: { id },
    });

    return { message: 'Anúncio eliminado com sucesso' };
  }

  async getStats(userId: string) {
    const [total, draft, published, failed] = await Promise.all([
      this.prisma.ad.count({ where: { userId } }),
      this.prisma.ad.count({ where: { userId, status: 'DRAFT' } }),
      this.prisma.ad.count({ where: { userId, status: 'PUBLISHED' } }),
      this.prisma.ad.count({ where: { userId, status: 'FAILED' } }),
    ]);

    const recentAds = await this.prisma.ad.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: {
        id: true,
        title: true,
        price: true,
        status: true,
        createdAt: true,
      },
    });

    return {
      total,
      byStatus: {
        draft,
        published,
        failed,
        archived: total - draft - published - failed,
      },
      recentAds,
    };
  }
}