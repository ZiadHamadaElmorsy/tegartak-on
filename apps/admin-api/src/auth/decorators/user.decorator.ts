import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/**
 * Extracts the authenticated user from the request.
 * The user is attached to the request by the AuthGuard.
 *
 * Usage:
 *   @Get('me')
 *   me(@User() user: AuthUser) { ... }
 *
 *   // Or access a single property:
 *   me(@User('id') id: string) { ... }
 */
export const User = createParamDecorator(
  (data: string | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user;

    return data ? user?.[data] : user;
  },
);
