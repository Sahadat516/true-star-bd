import { Injectable } from '@nestjs/common';
import { CreateOauthDto, OauthResponseDto } from '../dto/oauth.dto';

@Injectable()
export class OauthService {
  async handleExample(dto: CreateOauthDto): Promise<OauthResponseDto> {
    throw new Error('Not implemented');
  }
}
