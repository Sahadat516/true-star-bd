const fs = require('fs');
const path = require('path');

const basePath = path.join(__dirname, 'services', 'identity-service');

function createFile(filePath, content) {
  const fullPath = path.join(basePath, filePath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content.trim() + '\n', 'utf8');
}

// 1. Update Prisma Schema
const prismaPath = path.join(basePath, 'prisma', 'schema.prisma');
let prismaContent = fs.readFileSync(prismaPath, 'utf8');

const authBlock = `
model Role {
  id          String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  name        String   @unique
  description String?
  isSystem    Boolean  @default(false)
  createdAt   DateTime @default(now()) @db.Timestamptz
  updatedAt   DateTime @updatedAt @db.Timestamptz

  assignments RoleAssignment[]
  permissions RolePermission[]

  @@map("roles")
}

model Permission {
  id          String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  resource    String
  action      String
  description String?
  createdAt   DateTime @default(now()) @db.Timestamptz
  updatedAt   DateTime @updatedAt @db.Timestamptz

  roles       RolePermission[]

  @@unique([resource, action])
  @@map("permissions")
}

model RolePermission {
  roleId       String     @db.Uuid
  permissionId String     @db.Uuid

  role         Role       @relation(fields: [roleId], references: [id], onDelete: Cascade)
  permission   Permission @relation(fields: [permissionId], references: [id], onDelete: Cascade)

  @@id([roleId, permissionId])
  @@map("role_permissions")
}

model RoleAssignment {
  userId    String   @db.Uuid
  roleId    String   @db.Uuid
  tenantId  String?  @db.Uuid
  createdAt DateTime @default(now()) @db.Timestamptz

  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  role      Role     @relation(fields: [roleId], references: [id], onDelete: Cascade)

  @@id([userId, roleId])
  @@index([userId])
  @@map("role_assignments")
}

model Policy {
  id          String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  name        String   @unique
  effect      String   // ALLOW, DENY
  condition   Json     // ABAC logic
  priority    Int      @default(0)
  createdAt   DateTime @default(now()) @db.Timestamptz
  updatedAt   DateTime @updatedAt @db.Timestamptz

  @@map("policies")
}
`;

if (!prismaContent.includes("model Role ")) {
  prismaContent += "\n" + authBlock;
  fs.writeFileSync(prismaPath, prismaContent);
  
  // Patch User model
  let userPatch = `  roleAssignments RoleAssignment[]`;
  prismaContent = fs.readFileSync(prismaPath, 'utf8');
  fs.writeFileSync(prismaPath, prismaContent.replace('@@map("users")', userPatch + '\n\n  @@map("users")'));
}

// 2. Events definition update
const eventsPath = path.join(basePath, 'src', 'shared', 'events', 'domain-events.ts');
let eventsContent = fs.readFileSync(eventsPath, 'utf8');
const authEvents = `
export class RoleCreatedEvent {
  constructor(public readonly correlationId: string, public readonly roleId: string) {}
}
export class RoleUpdatedEvent {
  constructor(public readonly correlationId: string, public readonly roleId: string) {}
}
export class RoleDeletedEvent {
  constructor(public readonly correlationId: string, public readonly roleId: string) {}
}
export class PermissionGrantedEvent {
  constructor(public readonly correlationId: string, public readonly roleId: string, public readonly permissionId: string) {}
}
export class PermissionRevokedEvent {
  constructor(public readonly correlationId: string, public readonly roleId: string, public readonly permissionId: string) {}
}
export class AuthorizationSucceededEvent {
  constructor(public readonly correlationId: string, public readonly userId: string, public readonly resource: string, public readonly action: string) {}
}
export class AuthorizationDeniedEvent {
  constructor(public readonly correlationId: string, public readonly userId: string, public readonly resource: string, public readonly action: string, public readonly reason: string) {}
}
`;
if (!eventsContent.includes("AuthorizationSucceededEvent")) {
  fs.writeFileSync(eventsPath, eventsContent + "\n" + authEvents);
}

// 3. DTOs
createFile('src/modules/roles/presentation/dto/roles.dto.ts', `
import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsBoolean } from 'class-validator';

export class CreateRoleDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  description?: string;
}

export class UpdateRoleDto {
  @ApiProperty()
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  description?: string;
}
`);

createFile('src/modules/permissions/presentation/dto/permissions.dto.ts', `
import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class CreatePermissionDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  resource: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  action: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  description?: string;
}

export class AuthorizeCheckDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  userId: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  resource: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  action: string;
  
  @ApiProperty()
  @IsOptional()
  attributes?: Record<string, any>;
}

export class AuthorizeBatchDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  userId: string;

  @ApiProperty()
  checks: { resource: string; action: string; attributes?: Record<string, any> }[];
}
`);

// 4. Policy Engine (ABAC & RBAC combined)
createFile('src/modules/policies/application/engine/policy-engine.ts', `
import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { AuthorizationSucceededEvent, AuthorizationDeniedEvent } from '../../../../shared/events/domain-events';

const prisma = new PrismaClient();

@Injectable()
export class PolicyEngine {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async check(userId: string, resource: string, action: string, context: Record<string, any>, correlationId: string): Promise<boolean> {
    // 1. Load User Roles & Permissions
    const userAssignments = await prisma.roleAssignment.findMany({
      where: { userId },
      include: {
        role: {
          include: {
            permissions: {
              include: {
                permission: true
              }
            }
          }
        }
      }
    });

    const hasRbacPermission = userAssignments.some(assignment => 
      assignment.role.permissions.some(p => 
        (p.permission.resource === resource || p.permission.resource === '*') && 
        (p.permission.action === action || p.permission.action === '*')
      )
    );

    // Default Deny
    if (!hasRbacPermission) {
      this.eventEmitter.emit('authz.denied', new AuthorizationDeniedEvent(correlationId, userId, resource, action, 'RBAC_DENY'));
      return false;
    }

    // 2. Load ABAC Policies
    const policies = await prisma.policy.findMany({
      orderBy: { priority: 'desc' }
    });

    // 3. Evaluate Policies
    for (const policy of policies) {
      const condition = policy.condition as Record<string, any>;
      
      let match = true;
      for (const [key, expectedValue] of Object.entries(condition)) {
        if (context[key] !== expectedValue) {
          match = false;
          break;
        }
      }

      if (match) {
        if (policy.effect === 'DENY') {
          this.eventEmitter.emit('authz.denied', new AuthorizationDeniedEvent(correlationId, userId, resource, action, \`POLICY_DENY_\${policy.id}\`));
          return false; // Explicit Deny overrides all
        }
      }
    }

    // 4. Success
    this.eventEmitter.emit('authz.succeeded', new AuthorizationSucceededEvent(correlationId, userId, resource, action));
    return true;
  }
  
  async checkBatch(userId: string, checks: { resource: string, action: string, attributes?: Record<string, any> }[], correlationId: string): Promise<boolean[]> {
    const results = [];
    for (const check of checks) {
      results.push(await this.check(userId, check.resource, check.action, check.attributes || {}, correlationId));
    }
    return results;
  }
}
`);


// 5. Use Cases (Roles)
createFile('src/modules/roles/application/use-cases/manage-roles.use-case.ts', `
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { RoleCreatedEvent, RoleUpdatedEvent, RoleDeletedEvent } from '../../../../shared/events/domain-events';

const prisma = new PrismaClient();

@Injectable()
export class ManageRoles {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async create(name: string, description: string | undefined, correlationId: string) {
    const role = await prisma.role.create({
      data: { name, description, isSystem: false }
    });
    this.eventEmitter.emit('role.created', new RoleCreatedEvent(correlationId, role.id));
    return role;
  }

  async list() {
    return prisma.role.findMany();
  }

  async update(id: string, name: string | undefined, description: string | undefined, correlationId: string) {
    const role = await prisma.role.update({
      where: { id },
      data: { name, description }
    });
    this.eventEmitter.emit('role.updated', new RoleUpdatedEvent(correlationId, role.id));
    return role;
  }

  async delete(id: string, correlationId: string) {
    const role = await prisma.role.findUnique({ where: { id } });
    if (!role) throw new NotFoundException();
    if (role.isSystem) throw new Error('Cannot delete system roles');

    await prisma.role.delete({ where: { id } });
    this.eventEmitter.emit('role.deleted', new RoleDeletedEvent(correlationId, id));
  }
}
`);

createFile('src/modules/permissions/application/use-cases/manage-permissions.use-case.ts', `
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
`);

// 6. Controllers
createFile('src/modules/roles/presentation/roles.controller.ts', `
import { Controller, Post, Body, Headers, Get, Patch, Delete, Param } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import * as crypto from 'crypto';
import { CreateRoleDto, UpdateRoleDto } from './dto/roles.dto';
import { ManageRoles } from '../application/use-cases/manage-roles.use-case';

@ApiTags('Roles (RBAC)')
@Controller('roles')
export class RolesController {
  constructor(private readonly manageRoles: ManageRoles) {}

  @Post()
  @ApiOperation({ summary: 'Create a new role' })
  async createRole(@Body() dto: CreateRoleDto, @Headers('x-correlation-id') correlationId?: string) {
    return this.manageRoles.create(dto.name, dto.description, correlationId || crypto.randomUUID());
  }

  @Get()
  @ApiOperation({ summary: 'List roles' })
  async listRoles() {
    return this.manageRoles.list();
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a role' })
  async updateRole(@Param('id') id: string, @Body() dto: UpdateRoleDto, @Headers('x-correlation-id') correlationId?: string) {
    return this.manageRoles.update(id, dto.name, dto.description, correlationId || crypto.randomUUID());
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a role' })
  async deleteRole(@Param('id') id: string, @Headers('x-correlation-id') correlationId?: string) {
    await this.manageRoles.delete(id, correlationId || crypto.randomUUID());
    return { success: true };
  }
}
`);

createFile('src/modules/permissions/presentation/permissions.controller.ts', `
import { Controller, Post, Body, Headers, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, HttpCode } from '@nestjs/swagger';
import * as crypto from 'crypto';
import { CreatePermissionDto, AuthorizeCheckDto, AuthorizeBatchDto } from './dto/permissions.dto';
import { ManagePermissions } from '../application/use-cases/manage-permissions.use-case';
import { PolicyEngine } from '../../policies/application/engine/policy-engine';

@ApiTags('Permissions & Authorization (ABAC)')
@Controller('authorize')
export class PermissionsController {
  constructor(
    private readonly managePermissions: ManagePermissions,
    private readonly policyEngine: PolicyEngine
  ) {}

  @Post('/permissions')
  @ApiOperation({ summary: 'Create a permission' })
  async createPermission(@Body() dto: CreatePermissionDto) {
    return this.managePermissions.create(dto.resource, dto.action, dto.description);
  }

  @Get('/permissions')
  @ApiOperation({ summary: 'List permissions' })
  async listPermissions() {
    return this.managePermissions.list();
  }

  @Post('/check')
  @HttpCode(200)
  @ApiOperation({ summary: 'Evaluate single permission and ABAC policy' })
  async check(@Body() dto: AuthorizeCheckDto, @Headers('x-correlation-id') correlationId?: string) {
    const result = await this.policyEngine.check(dto.userId, dto.resource, dto.action, dto.attributes || {}, correlationId || crypto.randomUUID());
    return { allowed: result };
  }

  @Post('/batch')
  @HttpCode(200)
  @ApiOperation({ summary: 'Evaluate batch permissions' })
  async checkBatch(@Body() dto: AuthorizeBatchDto, @Headers('x-correlation-id') correlationId?: string) {
    const results = await this.policyEngine.checkBatch(dto.userId, dto.checks, correlationId || crypto.randomUUID());
    return { allowed: results };
  }
}
`);

// 7. Modules
createFile('src/modules/roles/roles.module.ts', `
import { Module } from '@nestjs/common';
import { RolesController } from './presentation/roles.controller';
import { ManageRoles } from './application/use-cases/manage-roles.use-case';

@Module({
  controllers: [RolesController],
  providers: [ManageRoles],
  exports: [ManageRoles],
})
export class RolesModule {}
`);

createFile('src/modules/policies/policies.module.ts', `
import { Module } from '@nestjs/common';
import { PolicyEngine } from './application/engine/policy-engine';

@Module({
  providers: [PolicyEngine],
  exports: [PolicyEngine],
})
export class PoliciesModule {}
`);

createFile('src/modules/permissions/permissions.module.ts', `
import { Module } from '@nestjs/common';
import { PermissionsController } from './presentation/permissions.controller';
import { ManagePermissions } from './application/use-cases/manage-permissions.use-case';
import { PoliciesModule } from '../policies/policies.module';

@Module({
  imports: [PoliciesModule],
  controllers: [PermissionsController],
  providers: [ManagePermissions],
  exports: [ManagePermissions],
})
export class PermissionsModule {}
`);


// 8. Docs
createFile('docs/AUTHORIZATION_PLATFORM.md', `
# Authorization Platform (Sprint 02.12)

## Overview
A high-performance Authorization Platform utilizing hybrid RBAC and ABAC to enable granular control across Enterprise Microservices. Implements "Default Deny" posture inherently.

## Architecture Pipeline
1. **RBAC Fast-Path**: The engine first evaluates Role-based permissions (\`Role\` -> \`RolePermission\` -> \`Permission\`). If the user does not possess the requisite resource-action tuple (e.g. \`resource: INVOICE\`, \`action: READ\`), the request immediately defaults to DENY.
2. **ABAC Policy Pipeline**: If RBAC passes, the engine iterates over all \`Policy\` configurations in Priority descending order.
3. **Explicit Deny Rules**: Attributes (\`country: US\`, \`riskLevel: HIGH\`) are evaluated. If a matching policy enforces a \`DENY\` effect, it overrides the RBAC grant.

## Clean Room Properties
- No hardcoded privileges. 
- Fully policy-driven.
- Database cascading gracefully cleans \`RolePermissions\` and \`RoleAssignments\` if a root \`Role\` is deleted.
- Events (\`AuthorizationSucceededEvent\`, \`AuthorizationDeniedEvent\`) provide 100% auditable telemetry into exactly *why* a decision was rendered.

## Security Posture
- **Least Privilege**: Super Admins do not bypass checks via boolean flags; they simply possess a role with \`resource: *\` and \`action: *\`.
- **Enumeration Resistance**: Correlation traces securely log denied attempts against \`POLICY_DENY_[id]\` internally, but externally only return \`{ allowed: false }\` without hinting at exact missing thresholds.
`);


console.log('Successfully scaffolded the Authorization Platform.');
