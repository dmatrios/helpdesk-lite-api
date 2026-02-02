import { Injectable, UnauthorizedException } from "@nestjs/common";
import * as bcrypt from "bcrypt";
import { JwtService } from "@nestjs/jwt";

import { LoginDto } from "./dto/login.dto";
import { UserRepository } from "../../users/application/ports/user-repository";
import { JwtPayload } from "../../shared/auth/jwt-payload.type";

@Injectable()
export class AuthService {
  constructor(
    private readonly usersRepo: UserRepository,
    private readonly jwt: JwtService
  ) {}

  async login(dto: LoginDto) {
    const user = await this.usersRepo.findByEmailWithPassword(dto.email);

    if (!user || user.isActive === false) {
      throw new UnauthorizedException("Credenciales inválidas.");
    }

    const ok = await bcrypt.compare(dto.password, user.passwordHash);
    if (!ok) {
      throw new UnauthorizedException("Credenciales inválidas.");
    }

    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = await this.jwt.signAsync(payload);

    return {
      success: true,
      data: {
        accessToken,
        tokenType: "Bearer",
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          isActive: user.isActive,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        },
      },
    };
  }

  async me(user: JwtPayload) {
    // data fresca desde BD
    const dbUser = await this.usersRepo.findById(user.sub);

    if (!dbUser || dbUser.isActive === false) {
      throw new UnauthorizedException("Tu sesión no es válida o ha expirado.");
    }

    return {
      success: true,
      data: {
        id: dbUser.id,
        email: dbUser.email,
        role: dbUser.role,
        isActive: dbUser.isActive,
        createdAt: dbUser.createdAt,
        updatedAt: dbUser.updatedAt,
      },
    };
  }
}
