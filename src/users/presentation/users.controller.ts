import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";

import { CreateUserDto } from "../application/dto/create-user.dto";
import { UsersService } from "../application/users.service";

import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../../shared/auth/roles.guard";
import { Roles } from "../../shared/auth/roles.decorator";
import { Role } from "../domain/role";

@ApiTags("users")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller("users")
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @ApiOperation({ summary: "Crear usuario (solo ADMIN)" })
  async create(@Body() dto: CreateUserDto) {
    const user = await this.usersService.create(dto);
    return { success: true, data: user };
  }

  @Get()
  @ApiOperation({ summary: "Listar usuarios (solo ADMIN)" })
  async list() {
    const users = await this.usersService.findAll();
    return { success: true, data: users };
  }

  @Get(":id")
  @ApiOperation({ summary: "Obtener usuario por id (solo ADMIN)" })
  async getById(@Param("id") id: string) {
    const user = await this.usersService.findOne(id);
    return { success: true, data: user };
  }
}
