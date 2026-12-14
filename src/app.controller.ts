import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service.ts';
import { ApiBearerAuth } from '@nestjs/swagger';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get('/')
  getHello(): string {
    return this.appService.getHello();
  }
  @Get('/access-token')
  @ApiBearerAuth('access-token')
  accessToken(): string {
    return 'access-token';
  }
  @Get('/refresh-token')
  @ApiBearerAuth('refresh_token')
  refreshToken(): string {
    return 'refresh-token';
  }
}
