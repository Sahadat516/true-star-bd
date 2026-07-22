import { Controller, Get, Delete, Post, Param, Req, Headers } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PrismaClient } from '@prisma/client';
import * as crypto from 'crypto';

import { RevokeSession } from '../application/use-cases/revoke-session.use-case';
import { LogoutSession } from '../application/use-cases/logout-session.use-case';

const prisma = new PrismaClient();

@ApiTags('Sessions')
@ApiBearerAuth()
@Controller('sessions')
export class SessionsController {
  constructor(
    private readonly revokeSession: RevokeSession,
    private readonly logoutSession: LogoutSession
  ) {}

  @Get()
  @ApiOperation({ summary: 'List active sessions' })
  async getSessions(@Req() req: any) {
    const userId = req.user?.id || '00000000-0000-0000-0000-000000000000';
    return prisma.session.findMany({ where: { userId, status: 'ACTIVE' } });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get session details' })
  async getSession(@Param('id') id: string, @Req() req: any) {
    const userId = req.user?.id || '00000000-0000-0000-0000-000000000000';
    return prisma.session.findUnique({ where: { id, userId } });
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Revoke a specific session' })
  async revokeSessionHandler(@Param('id') id: string, @Req() req: any, @Headers('x-correlation-id') correlationId?: string) {
    const userId = req.user?.id || '00000000-0000-0000-0000-000000000000';
    await this.revokeSession.execute(id, userId, correlationId || crypto.randomUUID());
    return { success: true };
  }

  @Post('logout')
  @ApiOperation({ summary: 'Logout current session' })
  async logout(@Req() req: any, @Headers('x-correlation-id') correlationId?: string) {
    const userId = req.user?.id || '00000000-0000-0000-0000-000000000000';
    const sessionId = req.user?.sessionId || '00000000-0000-0000-0000-000000000000';
    await this.logoutSession.execute(sessionId, userId, correlationId || crypto.randomUUID());
    return { success: true };
  }

  @Post('logout-all')
  @ApiOperation({ summary: 'Global logout (revoke all sessions)' })
  async logoutAll(@Req() req: any, @Headers('x-correlation-id') correlationId?: string) {
    const userId = req.user?.id || '00000000-0000-0000-0000-000000000000';
    await this.logoutSession.executeGlobal(userId, correlationId || crypto.randomUUID());
    return { success: true };
  }
}
