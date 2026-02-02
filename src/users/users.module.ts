import { Module } from "@nestjs/common";

import { UsersService } from "./application/users.service";
import { UsersController } from "./presentation/users.controller";
import { PrismaUserRepository } from "./infrastructure/prisma-user.repository";
import { UserRepository } from "./application/ports/user-repository";

// ✅ RBAC guard (necesita DI)
import { RolesGuard } from "../shared/auth/roles.guard";

@Module({
  controllers: [UsersController],
  providers: [
    UsersService,
    PrismaUserRepository,
    {
      provide: UserRepository,
      useExisting: PrismaUserRepository,
    },
    RolesGuard,
  ],
  exports: [UserRepository],
})
export class UsersModule {}
