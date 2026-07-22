import { Controller, Post, Body, Headers, Get, Param, Delete, HttpCode } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import * as crypto from 'crypto';

import { InitiateUploadDto, CompleteUploadDto } from './dto/media.dto';
import { InitiateAvatarUpload } from '../application/use-cases/initiate-avatar-upload.use-case';
import { CompleteAvatarUpload } from '../application/use-cases/complete-avatar-upload.use-case';
import { GetAvatar } from '../application/use-cases/get-avatar.use-case';
import { DeleteAvatar } from '../application/use-cases/delete-avatar.use-case';

@ApiTags('Avatar & Media')
@Controller('media')
export class MediaController {
  constructor(
    private readonly initiateAvatarUpload: InitiateAvatarUpload,
    private readonly completeAvatarUpload: CompleteAvatarUpload,
    private readonly getAvatar: GetAvatar,
    private readonly deleteAvatar: DeleteAvatar
  ) {}

  @Post('avatar/upload')
  @ApiOperation({ summary: 'Initiate Avatar Upload' })
  async initiateUpload(@Body() dto: InitiateUploadDto, @Headers('x-correlation-id') correlationId?: string) {
    return this.initiateAvatarUpload.execute(dto, correlationId || crypto.randomUUID());
  }

  @Post('avatar/:userId/:assetId/complete')
  @HttpCode(200)
  @ApiOperation({ summary: 'Complete Avatar Upload' })
  async completeUpload(
    @Param('userId') userId: string, 
    @Param('assetId') assetId: string, 
    @Body() dto: CompleteUploadDto, 
    @Headers('x-correlation-id') correlationId?: string
  ) {
    return this.completeAvatarUpload.execute(userId, assetId, dto, correlationId || crypto.randomUUID());
  }

  @Get('avatar/:userId')
  @ApiOperation({ summary: 'Get Avatar' })
  async get(@Param('userId') userId: string) {
    return this.getAvatar.execute(userId);
  }

  @Delete('avatar/:userId')
  @ApiOperation({ summary: 'Delete Avatar' })
  async remove(@Param('userId') userId: string, @Headers('x-correlation-id') correlationId?: string) {
    return this.deleteAvatar.execute(userId, correlationId || crypto.randomUUID());
  }
}
