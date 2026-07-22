import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';

const prisma = new PrismaClient();

@Injectable()
export class ManagePermissions {
  async create(resource: string, action: string, description: string | undefined) {
    return prisma.permission.create({
      data: { resource, action, description }
    });
  }

  async list() {
    return prisma.permission.findMany();
  }
}
