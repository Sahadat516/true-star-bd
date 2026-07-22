const fs = require('fs');
const path = require('path');

const basePath = path.join(__dirname, 'services', 'identity-service');
const modules = [
  'auth', 'users', 'sessions', 'devices', 'roles', 
  'permissions', 'policies', 'oauth', 'passkeys', 'mfa', 
  'audit', 'risk', 'verification', 'recovery', 'profile', 
  'consent', 'admin'
];

function createFile(filePath, content) {
  const fullPath = path.join(basePath, filePath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content.trim() + '\n', 'utf8');
}

// 1. Prisma Schema
createFile('prisma/schema.prisma', `
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id                String    @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  email             String    @unique
  username          String?   @unique
  passwordHash      String?
  isActive          Boolean   @default(true)
  createdAt         DateTime  @default(now()) @db.Timestamptz
  updatedAt         DateTime  @updatedAt @db.Timestamptz
  deletedAt         DateTime? @db.Timestamptz
  version           Int       @default(1)
  
  sessions          Session[]
  devices           Device[]
  identities        Identity[]
  passkeys          PasskeyCredential[]
  roles             UserRole[]
  mfaMethods        MfaMethod[]
  recoveryCodes     RecoveryCode[]
  consents          Consent[]

  @@map("users")
}

model Identity {
  id                String    @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  userId            String    @db.Uuid
  provider          String    
  providerId        String
  createdAt         DateTime  @default(now()) @db.Timestamptz
  updatedAt         DateTime  @updatedAt @db.Timestamptz

  user              User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  @@unique([provider, providerId])
  @@map("identities")
}

model Session {
  id                String    @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  userId            String    @db.Uuid
  deviceId          String?   @db.Uuid
  refreshTokenHash  String?
  ipAddress         String?
  userAgent         String?
  expiresAt         DateTime  @db.Timestamptz
  createdAt         DateTime  @default(now()) @db.Timestamptz
  updatedAt         DateTime  @updatedAt @db.Timestamptz

  user              User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  device            Device?   @relation(fields: [deviceId], references: [id], onDelete: SetNull)
  
  @@map("sessions")
}

model Device {
  id                String    @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  userId            String    @db.Uuid
  fingerprint       String
  isTrusted         Boolean   @default(false)
  lastIp            String?
  lastLogin         DateTime? @db.Timestamptz
  createdAt         DateTime  @default(now()) @db.Timestamptz
  updatedAt         DateTime  @updatedAt @db.Timestamptz

  user              User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  sessions          Session[]

  @@unique([userId, fingerprint])
  @@map("devices")
}

model PasskeyCredential {
  id                String    @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  userId            String    @db.Uuid
  credentialId      String    @unique
  publicKey         Bytes
  counter           BigInt
  transports        String[]
  createdAt         DateTime  @default(now()) @db.Timestamptz
  updatedAt         DateTime  @updatedAt @db.Timestamptz
  
  user              User      @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@map("passkey_credentials")
}

model MfaMethod {
  id                String    @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  userId            String    @db.Uuid
  type              String    
  secret            String?
  isVerified        Boolean   @default(false)
  isDefault         Boolean   @default(false)
  createdAt         DateTime  @default(now()) @db.Timestamptz
  updatedAt         DateTime  @updatedAt @db.Timestamptz

  user              User      @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@map("mfa_methods")
}

model RecoveryCode {
  id                String    @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  userId            String    @db.Uuid
  codeHash          String
  usedAt            DateTime? @db.Timestamptz
  createdAt         DateTime  @default(now()) @db.Timestamptz

  user              User      @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@map("recovery_codes")
}

model Role {
  id                String    @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  name              String    @unique
  description       String?
  createdAt         DateTime  @default(now()) @db.Timestamptz
  updatedAt         DateTime  @updatedAt @db.Timestamptz
  version           Int       @default(1)

  users             UserRole[]
  permissions       RolePermission[]

  @@map("roles")
}

model Permission {
  id                String    @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  action            String    
  resource          String
  createdAt         DateTime  @default(now()) @db.Timestamptz
  updatedAt         DateTime  @updatedAt @db.Timestamptz

  roles             RolePermission[]

  @@unique([action, resource])
  @@map("permissions")
}

model UserRole {
  userId            String    @db.Uuid
  roleId            String    @db.Uuid
  assignedAt        DateTime  @default(now()) @db.Timestamptz

  user              User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  role              Role      @relation(fields: [roleId], references: [id], onDelete: Cascade)

  @@id([userId, roleId])
  @@map("user_roles")
}

model RolePermission {
  roleId            String    @db.Uuid
  permissionId      String    @db.Uuid
  assignedAt        DateTime  @default(now()) @db.Timestamptz

  role              Role      @relation(fields: [roleId], references: [id], onDelete: Cascade)
  permission        Permission @relation(fields: [permissionId], references: [id], onDelete: Cascade)

  @@id([roleId, permissionId])
  @@map("role_permissions")
}

model Consent {
  id                String    @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  userId            String    @db.Uuid
  type              String    
  granted           Boolean   @default(true)
  ipAddress         String?
  userAgent         String?
  createdAt         DateTime  @default(now()) @db.Timestamptz
  updatedAt         DateTime  @updatedAt @db.Timestamptz

  user              User      @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@map("consents")
}

model AuditEvent {
  id                String    @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  actorId           String?   @db.Uuid
  action            String
  resource          String
  resourceId        String?
  status            String    
  metadata          Json?
  ipAddress         String?
  userAgent         String?
  createdAt         DateTime  @default(now()) @db.Timestamptz

  @@index([actorId])
  @@index([action, resource])
  @@map("audit_events")
}
`);

createFile('package.json', `
{
  "name": "identity-service",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "build": "nest build",
    "start": "nest start"
  },
  "dependencies": {
    "@nestjs/common": "^10.0.0",
    "@nestjs/core": "^10.0.0",
    "@nestjs/platform-fastify": "^10.0.0",
    "@nestjs/swagger": "^7.0.0",
    "@prisma/client": "^5.0.0",
    "class-transformer": "^0.5.1",
    "class-validator": "^0.14.0",
    "fastify": "^4.0.0",
    "reflect-metadata": "^0.1.13",
    "rxjs": "^7.8.1",
    "zod": "^3.22.4"
  },
  "devDependencies": {
    "@nestjs/cli": "^10.0.0",
    "prisma": "^5.0.0",
    "typescript": "^5.1.3"
  }
}
`);

createFile('tsconfig.json', `
{
  "compilerOptions": {
    "module": "commonjs",
    "declaration": true,
    "removeComments": true,
    "emitDecoratorMetadata": true,
    "experimentalDecorators": true,
    "allowSyntheticDefaultImports": true,
    "target": "ES2021",
    "sourceMap": true,
    "outDir": "./dist",
    "baseUrl": "./",
    "incremental": true,
    "skipLibCheck": true,
    "strictNullChecks": true,
    "noImplicitAny": true,
    "strictBindCallApply": true,
    "forceConsistentCasingInFileNames": true
  }
}
`);

createFile('nest-cli.json', `
{
  "$schema": "https://json.schemastore.org/nest-cli",
  "collection": "@nestjs/schematics",
  "sourceRoot": "src",
  "compilerOptions": {
    "builder": "swc",
    "typeCheck": true
  }
}
`);

createFile('src/main.ts', `
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter()
  );

  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));
  app.enableCors();

  const config = new DocumentBuilder()
    .setTitle('Identity Platform API')
    .setDescription('Identity and Access Management API foundation')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
    
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document);

  await app.listen(3000, '0.0.0.0');
}
bootstrap();
`);

let appModuleImports = [];
let appModuleClasses = [];

modules.forEach(mod => {
  const capitalized = mod.charAt(0).toUpperCase() + mod.slice(1);
  const className = capitalized + "Module";
  
  appModuleImports.push("import { " + className + " } from './modules/" + mod + "/" + mod + ".module';");
  appModuleClasses.push(className);
  
  createFile("src/modules/" + mod + "/domain/entities/" + mod + ".entity.ts", `
export class ${capitalized}Entity {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}
`);

  createFile("src/modules/" + mod + "/application/dto/" + mod + ".dto.ts", `
import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

export class Create${capitalized}Dto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  exampleField: string;
}

export class ${capitalized}ResponseDto {
  @ApiProperty()
  id: string;
}
`);

  createFile("src/modules/" + mod + "/application/services/" + mod + ".service.ts", `
import { Injectable } from '@nestjs/common';
import { Create${capitalized}Dto, ${capitalized}ResponseDto } from '../dto/${mod}.dto';

@Injectable()
export class ${capitalized}Service {
  async handleExample(dto: Create${capitalized}Dto): Promise<${capitalized}ResponseDto> {
    throw new Error('Not implemented');
  }
}
`);

  createFile("src/modules/" + mod + "/presentation/" + mod + ".controller.ts", `
import { Controller, Get, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ${capitalized}Service } from '../application/services/${mod}.service';
import { Create${capitalized}Dto, ${capitalized}ResponseDto } from '../application/dto/${mod}.dto';

@ApiTags('${capitalized}')
@Controller('${mod}')
export class ${capitalized}Controller {
  constructor(private readonly service: ${capitalized}Service) {}

  @Post()
  @ApiOperation({ summary: 'Create new ${mod} record' })
  @ApiResponse({ status: 201, type: ${capitalized}ResponseDto })
  async create(@Body() dto: Create${capitalized}Dto): Promise<${capitalized}ResponseDto> {
    return this.service.handleExample(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all ${mod}' })
  async findAll() {
    return [];
  }
}
`);

  createFile("src/modules/" + mod + "/" + mod + ".module.ts", `
import { Module } from '@nestjs/common';
import { ${capitalized}Controller } from './presentation/${mod}.controller';
import { ${capitalized}Service } from './application/services/${mod}.service';

@Module({
  controllers: [${capitalized}Controller],
  providers: [${capitalized}Service],
  exports: [${capitalized}Service],
})
export class ${className} {}
`);
});

createFile('src/app.module.ts', `
import { Module } from '@nestjs/common';
${appModuleImports.join('\\n')}

@Module({
  imports: [
    ${appModuleClasses.join(',\\n    ')}
  ],
})
export class AppModule {}
`);

createFile('src/shared/config/configuration.ts', `
export default () => ({
  port: parseInt(process.env.PORT, 10) || 3000,
  database: {
    url: process.env.DATABASE_URL,
  },
  redis: {
    url: process.env.REDIS_URL,
  },
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',
  },
});
`);

createFile('src/shared/errors/standard-error.ts', `
export class DomainError extends Error {
  constructor(public message: string, public code: string) {
    super(message);
    this.name = 'DomainError';
  }
}

export class AuthenticationError extends Error {
  constructor(public message: string = 'Unauthorized') {
    super(message);
    this.name = 'AuthenticationError';
  }
}
`);

createFile('src/shared/security/password-hasher.interface.ts', `
export interface IPasswordHasher {
  hash(password: string): Promise<string>;
  compare(password: string, hash: string): Promise<boolean>;
}
`);

createFile('src/shared/security/token-provider.interface.ts', `
export interface ITokenProvider {
  sign(payload: any, options?: any): Promise<string>;
  verify(token: string): Promise<any>;
}
`);

console.log('Successfully scaffolded the Identity Platform foundation.');
