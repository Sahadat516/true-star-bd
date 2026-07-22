import { Controller, Get, Patch, Delete, Param, Body, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

@ApiTags('Devices')
@ApiBearerAuth()
@Controller('devices')
export class DevicesController {
  
  @Get()
  @ApiOperation({ summary: 'List user devices' })
  async getDevices(@Req() req: any) {
    const userId = req.user?.id || '00000000-0000-0000-0000-000000000000';
    return prisma.device.findMany({ where: { userId } });
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Rename a device' })
  async renameDevice(@Param('id') id: string, @Body() dto: { name: string }, @Req() req: any) {
    const userId = req.user?.id || '00000000-0000-0000-0000-000000000000';
    return prisma.device.update({
      where: { id, userId },
      data: { name: dto.name }
    });
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remove a device' })
  async removeDevice(@Param('id') id: string, @Req() req: any) {
    const userId = req.user?.id || '00000000-0000-0000-0000-000000000000';
    await prisma.device.delete({ where: { id, userId } });
    return { success: true };
  }
}
