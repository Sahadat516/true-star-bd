import { Controller, Post, Body, Headers, Req, Get, Patch, Delete, Param, HttpCode } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import * as crypto from 'crypto';

import { RegistrationResponseDto, AuthenticationResponseDto, RenamePasskeyDto } from './dto/passkeys.dto';
import { RegisterPasskey } from '../application/use-cases/register-passkey.use-case';
import { AuthenticatePasskey } from '../application/use-cases/authenticate-passkey.use-case';
import { ManagePasskeys } from '../application/use-cases/manage-passkeys.use-case';

@ApiTags('Passkeys')
@ApiBearerAuth()
@Controller('auth/passkeys')
export class PasskeysController {
  constructor(
    private readonly registerPasskey: RegisterPasskey,
    private readonly authenticatePasskey: AuthenticatePasskey,
    private readonly managePasskeys: ManagePasskeys,
  ) {}

  @Post('register/options')
  @ApiOperation({ summary: 'Generate registration challenge' })
  async registerOptions(@Req() req: any, @Headers('x-correlation-id') correlationId?: string) {
    const userId = req.user?.id || '00000000-0000-0000-0000-000000000000';
    const email = req.user?.email || 'user@example.com';
    return this.registerPasskey.generateOptions(userId, email, correlationId || crypto.randomUUID());
  }

  @Post('register/verify')
  @HttpCode(200)
  @ApiOperation({ summary: 'Verify registration challenge' })
  async registerVerify(@Body() dto: RegistrationResponseDto, @Req() req: any, @Headers('x-correlation-id') correlationId?: string) {
    const userId = req.user?.id || '00000000-0000-0000-0000-000000000000';
    return this.registerPasskey.verify(userId, dto.response, correlationId || crypto.randomUUID());
  }

  @Post('authenticate/options')
  @ApiOperation({ summary: 'Generate authentication challenge' })
  async authenticateOptions(@Req() req: any, @Headers('x-correlation-id') correlationId?: string) {
    const userId = req.user?.id || '00000000-0000-0000-0000-000000000000';
    return this.authenticatePasskey.generateOptions(userId, correlationId || crypto.randomUUID());
  }

  @Post('authenticate/verify')
  @HttpCode(200)
  @ApiOperation({ summary: 'Verify authentication challenge' })
  async authenticateVerify(@Body() dto: AuthenticationResponseDto, @Req() req: any, @Headers('x-correlation-id') correlationId?: string) {
    const userId = req.user?.id || '00000000-0000-0000-0000-000000000000';
    const isValid = await this.authenticatePasskey.verify(userId, dto.response, correlationId || crypto.randomUUID());
    
    // NOTE: Tokens generation happens externally via the Orchestrator. 
    // Passkey module solely asserts boolean correctness.
    return { success: isValid };
  }

  @Get()
  @ApiOperation({ summary: 'List active passkeys' })
  async listPasskeys(@Req() req: any) {
    const userId = req.user?.id || '00000000-0000-0000-0000-000000000000';
    return this.managePasskeys.list(userId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Rename a passkey' })
  async renamePasskey(@Param('id') id: string, @Body() dto: RenamePasskeyDto, @Req() req: any) {
    const userId = req.user?.id || '00000000-0000-0000-0000-000000000000';
    await this.managePasskeys.rename(userId, id, dto.name, crypto.randomUUID());
    return { success: true };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Revoke/Delete a passkey' })
  async deletePasskey(@Param('id') id: string, @Req() req: any) {
    const userId = req.user?.id || '00000000-0000-0000-0000-000000000000';
    await this.managePasskeys.delete(userId, id, crypto.randomUUID());
    return { success: true };
  }
}
