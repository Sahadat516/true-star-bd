import { Injectable, BadRequestException } from '@nestjs/common';
import { AuthenticateDto } from '../../presentation/dto/auth.dto';
import { EmailService } from '../../../users/domain/services/email.service';

@Injectable()
export class ValidateAuthenticationRequest {
  constructor(private readonly emailService: EmailService) {}

  execute(dto: AuthenticateDto): { email: string; password: string } {
    if (!dto.email || !dto.password) {
      throw new BadRequestException('Email and password are required');
    }
    const normalizedEmail = this.emailService.normalize(dto.email);
    return { email: normalizedEmail, password: dto.password };
  }
}
