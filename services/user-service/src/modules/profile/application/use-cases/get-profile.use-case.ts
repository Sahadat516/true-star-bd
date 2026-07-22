import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

@Injectable()
export class GetProfile {
  async execute(userId: string) {
    const profile = await prisma.userProfile.findUnique({ where: { id: userId } });
    if (!profile) throw new NotFoundException('Profile not found');
    return profile;
  }
}
