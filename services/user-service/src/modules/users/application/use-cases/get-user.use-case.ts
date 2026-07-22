import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

@Injectable()
export class GetUser {
  async getById(id: string) {
    const user = await prisma.userProfile.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async getByIdentityId(identityId: string) {
    const user = await prisma.userProfile.findUnique({ where: { identityId } });
    if (!user) throw new NotFoundException('User not found for this identity');
    return user;
  }
}
