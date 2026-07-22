import { Controller, Post, Body, Headers, Ip, HttpCode } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import * as crypto from 'crypto';

import { RequestRecoveryDto, VerifyRecoveryTokenDto, ResetPasswordDto } from './dto/recovery.dto';
import { RequestRecovery } from '../application/use-cases/request-recovery.use-case';
import { VerifyRecovery } from '../application/use-cases/verify-recovery.use-case';
import { ResetPassword } from '../application/use-cases/reset-password.use-case';

@ApiTags('Password Recovery')
@Controller('auth/password-recovery')
export class RecoveryController {
  constructor(
    private readonly requestRecovery: RequestRecovery,
    private readonly verifyRecovery: VerifyRecovery,
    private readonly resetPassword: ResetPassword,
  ) {}

  @Post('request')
  @HttpCode(202)
  @ApiOperation({ summary: 'Request password recovery (Enumeration resistant)' })
  @ApiResponse({ status: 202, description: 'Accepted' })
  async request(
    @Body() dto: RequestRecoveryDto,
    @Ip() ipAddress: string,
    @Headers('user-agent') userAgent: string,
    @Headers('x-correlation-id') correlationId?: string
  ) {
    const traceId = correlationId || crypto.randomUUID();
    await this.requestRecovery.execute(dto.email, traceId, { ipAddress, userAgent: userAgent || 'unknown' });
    // Always return empty 202
  }

  @Post('verify')
  @HttpCode(200)
  @ApiOperation({ summary: 'Verify recovery token' })
  @ApiResponse({ status: 200, description: 'Token verified' })
  async verify(
    @Body() dto: VerifyRecoveryTokenDto,
    @Ip() ipAddress: string,
    @Headers('user-agent') userAgent: string,
    @Headers('x-correlation-id') correlationId?: string
  ) {
    const traceId = correlationId || crypto.randomUUID();
    await this.verifyRecovery.execute(dto.token, traceId, { ipAddress, userAgent: userAgent || 'unknown' });
    return { success: true };
  }

  @Post('reset')
  @HttpCode(200)
  @ApiOperation({ summary: 'Reset password and revoke sessions' })
  @ApiResponse({ status: 200, description: 'Password reset' })
  async reset(
    @Body() dto: ResetPasswordDto,
    @Headers('x-correlation-id') correlationId?: string
  ) {
    const traceId = correlationId || crypto.randomUUID();
    await this.resetPassword.execute(dto.token, dto.newPassword, traceId);
    return { success: true };
  }
}
