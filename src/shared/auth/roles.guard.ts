import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { ROLES_KEY } from "./roles.decorator";
import { Role } from "../../users/domain/role";
import { JwtPayload } from "./jwt-payload.type";

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(ctx: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      ctx.getHandler(),
      ctx.getClass(),
    ]);

    // Si no piden roles, se permite (solo autenticar será responsabilidad del JwtAuthGuard)
    if (!requiredRoles || requiredRoles.length === 0) return true;

    const req = ctx.switchToHttp().getRequest();
    const user = req.user as JwtPayload | undefined;

    if (!user) {
      // Debe estar JwtAuthGuard antes; si no está, igual bloqueamos
      throw new ForbiddenException("No tienes permisos para realizar esta acción.");
    }

    const allowed = requiredRoles.includes(user.role);
    if (!allowed) {
      throw new ForbiddenException("No tienes permisos para realizar esta acción.");
    }

    return true;
  }
}
