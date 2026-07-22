import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient(); // Inject PrismaService in production

@Injectable()
export class ResolveIdentity {
  async execute(normalizedEmail: string): Promise<any> {
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      include: { credentials: { include: { passwordData: true } } }
    });
    
    // We do NOT throw UnauthorizedException here to allow the workflow to handle it.
    // Instead, we return null if not found.
    return user;
  }
}
