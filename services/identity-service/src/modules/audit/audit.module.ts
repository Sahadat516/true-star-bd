import { Module } from '@nestjs/common';
import { AuditController } from './presentation/audit.controller';
import { AuditWriterService } from './application/services/audit-writer.service';
import { ReadAudit } from './application/use-cases/read-audit.use-case';
import { ManageCompliance } from './application/use-cases/manage-compliance.use-case';

@Module({
  controllers: [AuditController],
  providers: [AuditWriterService, ReadAudit, ManageCompliance],
})
export class AuditModule {}
