import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';

const HOUR_MS = 60 * 60 * 1000;
const GUEST_REQUESTS_PER_HOUR = 30;

// С токеном — обычная JWT-проверка. Без токена пускаем только при SCANS_ALLOW_GUEST=true
// (пока в приложении нет экрана входа) и с общим лимитом, чтобы не потратить весь AI-баланс.
@Injectable()
export class ScansGuard implements CanActivate {
  private guestRequests: number[] = [];

  constructor(
    private readonly jwtAuthGuard: JwtAuthGuard,
    private readonly config: ConfigService,
  ) {}

  canActivate(context: ExecutionContext): boolean | Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    if (request.headers.authorization) {
      return this.jwtAuthGuard.canActivate(context);
    }
    if (this.config.get<string>('SCANS_ALLOW_GUEST') !== 'true') {
      throw new UnauthorizedException('Missing access token');
    }

    const now = Date.now();
    this.guestRequests = this.guestRequests.filter(
      (time) => now - time < HOUR_MS,
    );
    if (this.guestRequests.length >= GUEST_REQUESTS_PER_HOUR) {
      throw new HttpException(
        'Guest scan limit reached, try again later',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    this.guestRequests.push(now);
    return true;
  }
}
