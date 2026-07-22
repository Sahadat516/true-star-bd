import { Controller, Post, Body, Headers, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import * as crypto from 'crypto';

import { RefreshTokenRequestDto, RevokeTokenRequestDto, IntrospectTokenRequestDto } from './dto/token.dto';
import { RotateRefreshToken } from '../application/use-cases/rotate-refresh-token.use-case';
import { RevokeRefreshToken } from '../application/use-cases/revoke-refresh-token.use-case';
import { IntrospectToken } from '../application/use-cases/introspect-token.use-case';

@ApiTags('Tokens')
@Controller('auth/token')
export class TokenController {
  constructor(
    private readonly rotateRefreshToken: RotateRefreshToken,
    private readonly revokeRefreshToken: RevokeRefreshToken,
    private readonly introspectToken: IntrospectToken
  ) {}

  @Post('refresh')
  @ApiOperation({ summary: 'Rotate Refresh Token family to issue new pair' })
  async refresh(
    @Body() dto: RefreshTokenRequestDto,
    @Headers('x-correlation-id') correlationId?: string,
  ) {
    const traceId = correlationId || crypto.randomUUID();
    return this.rotateRefreshToken.execute(dto.refreshToken, traceId);
  }

  @Post('revoke')
  @ApiOperation({ summary: 'Revoke a specific refresh token' })
  async revoke(@Body() dto: RevokeTokenRequestDto) {
    await this.revokeRefreshToken.execute(dto.refreshToken);
    return { success: true };
  }

  @Get('introspect')
  @ApiOperation({ summary: 'Introspect an access token' })
  async introspect(@Query() dto: IntrospectTokenRequestDto) {
    return this.introspectToken.execute(dto.accessToken);
  }
}
