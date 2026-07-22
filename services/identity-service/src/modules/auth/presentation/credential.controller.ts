import { Controller, Post, Put, Delete, Body, Param, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ChangePasswordRequestDto, CredentialResponseDto } from './dto/credential.dto';

@ApiTags('Credentials')
@Controller('auth/credentials')
@ApiBearerAuth()
export class CredentialController {
  
  @Get()
  @ApiOperation({ summary: 'List all user credentials' })
  @ApiResponse({ status: 200, type: [CredentialResponseDto] })
  async listCredentials(): Promise<CredentialResponseDto[]> {
    return [];
  }

  @Put('password')
  @ApiOperation({ summary: 'Change password credential' })
  @ApiResponse({ status: 204 })
  async changePassword(@Body() dto: ChangePasswordRequestDto): Promise<void> {
    // Delegates to ChangePasswordUseCase
  }

  @Put(':id/disable')
  @ApiOperation({ summary: 'Disable a specific credential' })
  @ApiResponse({ status: 204 })
  async disableCredential(@Param('id') id: string): Promise<void> {
    // Delegates to DisableCredentialUseCase
  }

  @Put(':id/enable')
  @ApiOperation({ summary: 'Enable a specific credential' })
  @ApiResponse({ status: 204 })
  async enableCredential(@Param('id') id: string): Promise<void> {
    // Delegates to EnableCredentialUseCase
  }
}
