import { Injectable, UnauthorizedException } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import { ConfigService } from "@nestjs/config";

import type { JwtPayload } from "../../shared/auth/jwt-payload.type";
import { UserRepository } from "../../users/application/ports/user-repository";

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly config: ConfigService,
    private readonly usersRepo: UserRepository
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.getOrThrow<string>("JWT_SECRET"),
    });
  }

  async validate(payload: JwtPayload): Promise<JwtPayload> {
    const user = await this.usersRepo.findById(payload.sub);

    if (!user || user.isActive === false) {
      throw new UnauthorizedException("Tu sesión no es válida o ha expirado.");
    }

    return {
      sub: user.id,
      email: user.email,
      role: user.role,
    };
  }
}
