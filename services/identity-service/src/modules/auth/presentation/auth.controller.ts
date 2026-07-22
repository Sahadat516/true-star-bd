import { Controller, Post, Body, Headers, Ip } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiHeader } from '@nestjs/swagger';
import { RegistrationWorkflow } from '../application/workflows/registration.workflow';
import { AuthenticateWithPassword } from '../application/use-cases/authenticate-with-password.use-case';
import { RegisterUserDto, UserRegistrationResponseDto, AuthenticateDto, AuthenticationResultDto } from './dto/auth.dto';
import * as crypto from 'crypto';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {

  @Post('login')
  @ApiOperation({ summary: 'Orchestrated Enterprise Authentication Engine' })
  @ApiResponse({ status: 200, type: AuthenticationResultDto })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  async login(
    @Body() dto: AuthenticateDto,
    @Ip() ipAddress: string,
    @Headers('user-agent') userAgent: string,
    @Headers('x-correlation-id') correlationId?: string,
  ): Promise<AuthenticationResultDto> {
    const traceId = correlationId || crypto.randomUUID();
    return this.authenticateWithPassword.execute(dto, {
      correlationId: traceId,
      ipAddress: ipAddress || 'unknown',
      userAgent: userAgent || 'unknown',
    });
  }

  constructor(
    private readonly registrationWorkflow: RegistrationWorkflow,
    private readonly authenticateWithPassword: AuthenticateWithPassword
  ) {}

  @Post('register')
  @ApiOperation({ summary: 'Orchestrated Enterprise Registration Workflow' })
  @ApiHeader({ name: 'x-idempotency-key', required: false, description: 'Client-provided deduplication key' })
  @ApiResponse({ status: 201, type: UserRegistrationResponseDto })
  async register(
    @Body() dto: RegisterUserDto,
    @Headers('x-idempotency-key') idempotencyKey?: string,
    @Headers('x-correlation-id') correlationId?: string,
  ): Promise<UserRegistrationResponseDto> {
    // Generate Trace/Correlation ID if not provided by API Gateway
    const traceId = correlationId || crypto.randomUUID();

    return this.registrationWorkflow.execute(dto, {
      correlationId: traceId,
      idempotencyKey,
    });
  }
}
