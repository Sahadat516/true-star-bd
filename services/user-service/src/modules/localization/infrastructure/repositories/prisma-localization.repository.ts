import { Injectable, ConflictException, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaClient, Localization } from '@prisma/client';
import { ILocalizationRepository, UpdateLocalizationPayload } from '../../application/repositories/localization.repository.interface';

const prisma = new PrismaClient();

@Injectable()
export class PrismaLocalizationRepository implements ILocalizationRepository {
  
  async create(userId: string): Promise<Localization> {
    const existing = await this.exists(userId);
    if (existing) throw new ConflictException('Localization context already exists');

    return prisma.localization.create({
      data: {
        userId,
        audits: {
          create: { action: 'CREATED' }
        }
      }
    });
  }

  async findByUser(userId: string): Promise<Localization | null> {
    return prisma.localization.findUnique({ where: { userId } });
  }

  async update(userId: string, payload: UpdateLocalizationPayload, version: number): Promise<Localization> {
    

    return prisma.$transaction(async (tx) => {
      const loc = await tx.localization.findUnique({ where: { userId } });
      if (!loc) throw new NotFoundException('Localization not found');
      if (loc.version !== version) throw new ConflictException('Optimistic lock failed');

      return tx.localization.update({
        where: { id: loc.id },
        data: {
          ...payload,
          version: { increment: 1 },
          audits: {
            create: { action: 'UPDATED', metadata: payload as any }
          }
        }
      });
    });
  }

  async reset(userId: string): Promise<Localization> {
    return prisma.$transaction(async (tx) => {
      const loc = await tx.localization.findUnique({ where: { userId } });
      if (!loc) throw new NotFoundException('Localization not found');

      return tx.localization.update({
        where: { id: loc.id },
        data: {
          localeCode: 'en-US',
          languageCode: 'en',
          countryCode: 'US',
          regionCode: null,
          timezone: 'UTC',
          dateFormat: 'YYYY-MM-DD',
          timeFormat: '24h',
          numberFormat: 'en-US',
          measurementSystem: 'METRIC',
          calendarSystem: 'GREGORIAN',
          textDirection: 'LTR',
          version: { increment: 1 },
          audits: {
            create: { action: 'RESET_TO_DEFAULTS' }
          }
        }
      });
    });
  }

  async archive(userId: string): Promise<Localization> {
    return prisma.$transaction(async (tx) => {
      const loc = await tx.localization.findUnique({ where: { userId } });
      if (!loc) throw new NotFoundException('Localization not found');

      return tx.localization.update({
        where: { id: loc.id },
        data: {
          isActive: false,
          archivedAt: new Date(),
          audits: { create: { action: 'ARCHIVED' } }
        }
      });
    });
  }

  async restore(userId: string): Promise<Localization> {
    return prisma.$transaction(async (tx) => {
      const loc = await tx.localization.findUnique({ where: { userId } });
      if (!loc) throw new NotFoundException('Localization not found');

      return tx.localization.update({
        where: { id: loc.id },
        data: {
          isActive: true,
          archivedAt: null,
          audits: { create: { action: 'RESTORED' } }
        }
      });
    });
  }

  async exists(userId: string): Promise<boolean> {
    const count = await prisma.localization.count({ where: { userId } });
    return count > 0;
  }

  }
