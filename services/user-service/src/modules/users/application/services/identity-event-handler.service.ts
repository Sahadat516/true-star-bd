import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { IdentityRegisteredEvent, IdentityDeletedEvent } from '../../../../shared/events/domain-events';
import { CreateUserDomain } from '../use-cases/create-user.use-case';
import { ManageUserLifecycle } from '../use-cases/manage-lifecycle.use-case';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

@Injectable()
export class IdentityEventHandlerService {
  private readonly logger = new Logger(IdentityEventHandlerService.name);

  constructor(
    private readonly createUserDomain: CreateUserDomain,
    private readonly manageLifecycle: ManageUserLifecycle
  ) {}

  @OnEvent('identity.registered', { async: true })
  async handleIdentityRegistered(event: IdentityRegisteredEvent) {
    try {
      this.logger.log(`Received IdentityRegisteredEvent for ${event.identityId}`);
      await this.createUserDomain.execute({ identityId: event.identityId }, event.correlationId);
    } catch (error) {
      if (error.status === 409) {
         this.logger.log(`Profile already exists for ${event.identityId}`);
      } else {
         this.logger.error(`Failed to handle identity registration: ${error.message}`);
      }
    }
  }

  @OnEvent('identity.deleted', { async: true })
  async handleIdentityDeleted(event: IdentityDeletedEvent) {
    try {
      this.logger.log(`Received IdentityDeletedEvent for ${event.identityId}`);
      const user = await prisma.userProfile.findUnique({ where: { identityId: event.identityId } });
      if (user) {
         await this.manageLifecycle.archiveUser(user.id, event.correlationId);
      }
    } catch (error) {
      this.logger.error(`Failed to handle identity deletion: ${error.message}`);
    }
  }
}
