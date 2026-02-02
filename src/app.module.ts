import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";

import { validateEnv } from "./shared/config/env.schema";
import { HealthController } from "./shared/http/health.controller";
import { PrismaModule } from "./shared/database/prisma.module";
import { UsersModule } from "./users/users.module";
import { AuthModule } from "./auth/auth.module";
import { TicketsModule } from "./tickets/tickets.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: validateEnv,
      envFilePath: [".env"],
    }),
    PrismaModule,
    UsersModule,
    AuthModule,
    TicketsModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
