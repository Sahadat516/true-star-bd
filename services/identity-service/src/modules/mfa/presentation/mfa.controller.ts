import { Controller, Post, Body, Headers, Ip, HttpCode, Req, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import * as crypto from 'crypto';

import { VerifyMfaDto, DisableMfaDto } from './dto/mfa.dto';
import { EnrollMfa } from '../application/use-cases/enroll-mfa.use-case';
import { VerifyMfa } from '../application/use-cases/verify-mfa.use-case';
import { DisableMfa } from '../application/use-cases/disable-mfa.use-case';
import { GenerateRecoveryCodes } from '../application/use-cases/generate-recovery-codes.use-case';

import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

@ApiTags('Multi-Factor Authentication')
@ApiBearerAuth()
@Controller('auth/mfa')
export class MfaController {
  constructor(
    private readonly enrollMfa: EnrollMfa,
    private readonly verifyMfa: VerifyMfa,
    private readonly disableMfa: DisableMfa,
    private readonly generateRecoveryCodes: GenerateRecoveryCodes,
  ) {}

  @Post('enroll')
  @ApiOperation({ summary: 'Start TOTP Enrollment (Returns QR URI)' })
  async enroll(@Req() req: any, @Headers('x-correlation-id') correlationId?: string) {
    const userId = req.user?.id || '00000000-0000-0000-0000-000000000000';
    const email = req.user?.email || 'user@example.com';
    const traceId = correlationId || crypto.randomUUID();
    
    return this.enrollMfa.execute(userId, email, traceId);
  }

  @Post('verify')
  @HttpCode(200)
  @ApiOperation({ summary: 'Verify TOTP code (Completes enrollment if pending)' })
  async verify(
    @Body() dto: VerifyMfaDto,
    @Ip() ipAddress: string,
    @Headers('user-agent') userAgent: string,
    @Req() req: any,
    @Headers('x-correlation-id') correlationId?: string
  ) {
    const userId = req.user?.id || '00000000-0000-0000-0000-000000000000';
    const traceId = correlationId || crypto.randomUUID();
    
    return this.verifyMfa.execute(userId, dto.methodId, dto.code, traceId, { ipAddress, userAgent: userAgent || 'unknown' });
  }

  @Post('disable')
  @HttpCode(200)
  @ApiOperation({ summary: 'Disable an MFA method' })
  async disable(@Body() dto: DisableMfaDto, @Req() req: any, @Headers('x-correlation-id') correlationId?: string) {
    const userId = req.user?.id || '00000000-0000-0000-0000-000000000000';
    const traceId = correlationId || crypto.randomUUID();
    await this.disableMfa.execute(userId, dto.methodId, traceId);
    return { success: true };
  }

  @Post('recovery-codes/regenerate')
  @ApiOperation({ summary: 'Invalidate old codes and generate a new batch' })
  async regenerateCodes(@Req() req: any, @Headers('x-correlation-id') correlationId?: string) {
    const userId = req.user?.id || '00000000-0000-0000-0000-000000000000';
    const traceId = correlationId || crypto.randomUUID();
    const codes = await this.generateRecoveryCodes.execute(userId, traceId);
    return { recoveryCodes: codes };
  }

  @Get('status')
  @ApiOperation({ summary: 'Get MFA status and registered methods' })
  async getStatus(@Req() req: any) {
    const userId = req.user?.id || '00000000-0000-0000-0000-000000000000';
    const methods = await prisma.mfaMethod.findMany({ 
      where: { userId, status: 'ACTIVE' },
      select: { id: true, type: true, isDefault: true, createdAt: true, lastUsedAt: true }
    });
    return { isMfaEnabled: methods.length > 0, methods };
  }
}
