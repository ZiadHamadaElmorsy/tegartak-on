import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthService } from '../auth.service';

/**
 * Global auth guard.
 *
 * Validates the `Authorization: Bearer <token>` header against Supabase Auth
 * and attaches the resolved merchant to `request.user`.
 *
 * Apply with `@UseGuards(AuthGuard)` on any controller or route that should
 * require an authenticated merchant.
 */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers['authorization'] as string | undefined;

    if (!authHeader) {
      throw new UnauthorizedException('Missing authorization header');
    }

    const [scheme, token] = authHeader.split(' ');

    if (scheme !== 'Bearer' || !token) {
      throw new UnauthorizedException(
        'Invalid authorization header. Expected: Bearer <token>',
      );
    }

    try {
      const user = await this.authService.getCurrentUser(token);
      // Attach the merchant to the request so it can be read via @User()
      request.user = user;
      return true;
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }
}
