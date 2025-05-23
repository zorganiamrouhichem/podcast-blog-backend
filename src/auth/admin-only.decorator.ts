import { applyDecorators, UseGuards } from '@nestjs/common';
import { Roles } from './roles.decorator';
import { AuthenticateGuard, RolesGuard } from './localGuard';

export function AdminOnly() {
  return applyDecorators(
    Roles(['admin']),
    UseGuards(AuthenticateGuard, RolesGuard)
  );
}
