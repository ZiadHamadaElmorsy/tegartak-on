import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHealth() {
    return {
      status: 'ok',
      service: 'admin-api',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    };
  }
}
