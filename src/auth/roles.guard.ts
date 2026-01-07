import { Injectable, CanActivate, ExecutionContext, ForbiddenException, Inject, forwardRef } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserRole } from '../users/user.entity';
import { ROLES_KEY } from './roles.decorator';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    @Inject(forwardRef(() => AuditService))
    private auditService: AuditService,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('User not authenticated');
    }

    const userRole = user.role as UserRole;

    const hasPermission = requiredRoles.some((role) =>
      this.hasRolePermission(userRole, role),
    );

    if (!hasPermission) {
      const reason = `Required role: ${requiredRoles.join(' or ')}, User role: ${userRole}`;
      this.auditService.logAccessDenied(user.id, user.email, userRole, reason);
      
      throw new ForbiddenException(
        `Access denied. ${reason}`,
      );
    }

    return true;
  }

  private hasRolePermission(userRole: UserRole, requiredRole: UserRole): boolean {
    const roleHierarchy: Record<UserRole, UserRole[]> = {
      [UserRole.OWNER]: [UserRole.OWNER, UserRole.ADMIN, UserRole.VIEWER],
      [UserRole.ADMIN]: [UserRole.ADMIN, UserRole.VIEWER],
      [UserRole.VIEWER]: [UserRole.VIEWER],
    };

    return roleHierarchy[userRole]?.includes(requiredRole) ?? false;
  }
}

