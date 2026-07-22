import { Controller, Post, Body, Headers, Ip, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiHeader, ApiBearerAuth } from '@nestjs/swagger';
import { VerificationWorkflow } from '../application/workflows/verification.workflow';
import { RequestVerificationDto, VerifyTokenDto } from './dto/verification.dto';
import * as crypto from 'crypto';

@ApiTags('Email Verification')
@Controller('auth/email-verification')
export class VerificationController {
  constructor(private readonly verificationWorkflow: VerificationWorkflow) {}

  @Post('request')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Request a new email verification token' })
  @ApiHeader({ name: 'x-correlation-id', required: false })
  @ApiResponse({ status: 202, description: 'Verification requested' })
  async requestVerification(
    @Body() dto: RequestVerificationDto,
    @Req() req: any,
    @Headers('x-correlation-id') correlationId?: string
  ): Promise<void> {
    // In real app, user ID is extracted from JWT via Guards. Using placeholder.
    const userId = req.user?.id || '00000000-0000-0000-0000-000000000000'; 
    const traceId = correlationId || crypto.randomUUID();
    
    await this.verificationWorkflow.requestEmailVerification({ userId, email: dto.email }, traceId);
  }

  @Post('verify')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Verify an email token' })
  @ApiResponse({ status: 200, description: 'Email successfully verified' })
  async verifyToken(
    @Body() dto: VerifyTokenDto,
    @Ip() ipAddress: string,
    @Headers('user-agent') userAgent: string,
    @Req() req: any,
    @Headers('x-correlation-id') correlationId?: string
  ): Promise<void> {
    const userId = req.user?.id || '00000000-0000-0000-0000-000000000000'; 
    const traceId = correlationId || crypto.randomUUID();

    await this.verificationWorkflow.verifyEmailToken({
      userId,
      token: dto.token,
      ipAddress,
      userAgent
    }, traceId);
  }
}
