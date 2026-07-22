import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

@ApiTags('Shared Configuration')
@Controller('configuration')
export class ConfigurationController {
  
  @Get('global')
  @ApiOperation({ summary: 'Get global system configurations and feature flags' })
  async getGlobalConfig() {
    return prisma.sharedConfiguration.findMany({
      where: { scope: 'GLOBAL', isActive: true }
    });
  }

  @Get('resolve/:userId')
  @ApiOperation({ summary: 'Resolve feature availability for a user' })
  async resolveUserFeatures(@Param('userId') userId: string) {
    // Merges global flags with user specific overrides
    const globals = await prisma.sharedConfiguration.findMany({ where: { scope: 'GLOBAL', category: 'features', isActive: true } });
    const userPrefs = await prisma.userPreferences.findUnique({ where: { userId }, include: { entries: true } });
    
    const features: Record<string, any> = {};
    globals.forEach(g => features[g.key] = g.value);
    
    if (userPrefs) {
      userPrefs.entries.filter(e => e.category === 'features').forEach(e => {
        features[e.key] = e.value;
      });
    }

    return { userId, features };
  }
}
