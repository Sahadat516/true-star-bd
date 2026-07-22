import { Injectable } from '@nestjs/common';
import { AuthenticationResultDto } from '../../presentation/dto/auth.dto';

@Injectable()
export class BuildAuthenticationResult {
  execute(userId: string): AuthenticationResultDto {
    return {
      userId,
      status: 'SUCCESS',
      authenticatedAt: new Date(),
      nextStep: 'SESSION_INITIALIZATION'
    };
  }
}
