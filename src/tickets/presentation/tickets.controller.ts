import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";

import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard";
import { CurrentUser } from "../../shared/auth/current-user.decorator";
import type { JwtPayload } from "../../shared/auth/jwt-payload.type";

import { TicketsService } from "../application/tickets.service";
import { CreateTicketDto } from "../application/dto/create-ticket.dto";
import { AssignTicketDto } from "../application/dto/assign-ticket.dto";
import { ChangeStatusDto } from "../application/dto/change-status.dto";
import { ListTicketsQueryDto } from "../application/dto/list-tickets-query.dto";

@ApiTags("tickets")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("tickets")
export class TicketsController {
  constructor(private readonly ticketsService: TicketsService) {}

  @Post()
  @ApiOperation({ summary: "Crear ticket (REQUESTER/ADMIN)" })
  async create(@CurrentUser() user: JwtPayload, @Body() dto: CreateTicketDto) {
    const ticket = await this.ticketsService.create(user, dto);
    return { success: true, data: ticket };
  }

  @Get()
  @ApiOperation({
    summary:
      "Listar tickets (REQUESTER: propios | AGENT: asignados | ADMIN: todos) con paginación/filtros",
  })
  async list(@CurrentUser() user: JwtPayload, @Query() query: ListTicketsQueryDto) {
    const result = await this.ticketsService.list(user, query);
    return { success: true, data: result.items, meta: result.meta };
  }

  @Get(":id")
  @ApiOperation({ summary: "Ver ticket por id (según permisos)" })
  async getById(@CurrentUser() user: JwtPayload, @Param("id") id: string) {
    const ticket = await this.ticketsService.getById(user, id);
    return { success: true, data: ticket };
  }

  @Patch(":id/assign")
  @ApiOperation({ summary: "Asignar ticket a agente (solo ADMIN)" })
  async assign(
    @CurrentUser() user: JwtPayload,
    @Param("id") id: string,
    @Body() dto: AssignTicketDto
  ) {
    const ticket = await this.ticketsService.assign(user, id, dto);
    return { success: true, data: ticket };
  }

  @Patch(":id/take")
  @ApiOperation({ summary: "Tomar ticket (auto-asignarse) (solo AGENT)" })
  async take(@CurrentUser() user: JwtPayload, @Param("id") id: string) {
    const ticket = await this.ticketsService.take(user, id);
    return { success: true, data: ticket };
  }

  @Patch(":id/status")
  @ApiOperation({ summary: "Cambiar estado (AGENT asignado o ADMIN)" })
  async changeStatus(
    @CurrentUser() user: JwtPayload,
    @Param("id") id: string,
    @Body() dto: ChangeStatusDto
  ) {
    const ticket = await this.ticketsService.changeStatus(user, id, dto);
    return { success: true, data: ticket };
  }
}
