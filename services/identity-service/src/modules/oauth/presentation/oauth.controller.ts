import { Controller, Post, Body, Headers, Req, Get, Delete, Param, Query, Res, HttpCode } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import * as crypto from 'crypto';

import { LinkProviderDto } from './dto/oauth.dto';
import { StartAuthorization } from '../application/use-cases/start-authorization.use-case';
import { HandleCallback } from '../application/use-cases/handle-callback.use-case';
import { ManageLinks } from '../application/use-cases/manage-links.use-case';

@ApiTags('OAuth & Federation')
@Controller('auth/oauth')
export class OAuthController {
  constructor(
    private readonly startAuth: StartAuthorization,
    private readonly handleCallback: HandleCallback,
    private readonly manageLinks: ManageLinks,
  ) {}

  @Get('providers')
  @ApiOperation({ summary: 'List supported identity providers' })
  async listProviders() {
    return this.manageLinks.getProviders();
  }

  @Get(':provider/authorize')
  @ApiOperation({ summary: 'Redirect to Identity Provider' })
  async authorize(@Param('provider') provider: string, @Res() res: any, @Headers('x-correlation-id') correlationId?: string) {
    const traceId = correlationId || crypto.randomUUID();
    const url = await this.startAuth.execute(provider, traceId);
    res.redirect(url);
  }

  @Get(':provider/callback')
  @ApiOperation({ summary: 'Handle Provider callback with code and state' })
  async callback(
    @Param('provider') provider: string,
    @Query('code') code: string,
    @Query('state') state: string,
    @Headers('x-correlation-id') correlationId?: string
  ) {
    const traceId = correlationId || crypto.randomUUID();
    const result = await this.handleCallback.execute(provider, code, state, traceId);
    // In production, this would set a session cookie or redirect to frontend with temporary auth code
    return result; 
  }

  @ApiBearerAuth()
  @Post('link')
  @HttpCode(200)
  @ApiOperation({ summary: 'Link an external identity provider to current account' })
  async link(@Body() dto: LinkProviderDto, @Req() req: any, @Headers('x-correlation-id') correlationId?: string) {
    const userId = req.user?.id || '00000000-0000-0000-0000-000000000000';
    const traceId = correlationId || crypto.randomUUID();
    await this.manageLinks.linkProvider(userId, dto.provider, dto.authCode, traceId);
    return { success: true };
  }

  @ApiBearerAuth()
  @Delete('link/:provider')
  @ApiOperation({ summary: 'Unlink a provider' })
  async unlink(@Param('provider') provider: string, @Req() req: any, @Headers('x-correlation-id') correlationId?: string) {
    const userId = req.user?.id || '00000000-0000-0000-0000-000000000000';
    const traceId = correlationId || crypto.randomUUID();
    await this.manageLinks.unlinkProvider(userId, provider, traceId);
    return { success: true };
  }
}
