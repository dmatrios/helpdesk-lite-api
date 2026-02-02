import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";

import { TicketRepository } from "./ports/ticket-repository";
import { CreateTicketDto } from "./dto/create-ticket.dto";
import { AssignTicketDto } from "./dto/assign-ticket.dto";
import { ChangeStatusDto } from "./dto/change-status.dto";
import { ListTicketsQueryDto } from "./dto/list-tickets-query.dto";

import { JwtPayload } from "../../shared/auth/jwt-payload.type";
import { Role } from "../../users/domain/role";
import { TicketStatus } from "../domain/ticket-status";
import { TicketPriority } from "../domain/ticket-priority";

@Injectable()
export class TicketsService {
  constructor(private readonly ticketsRepo: TicketRepository) {}

  async create(currentUser: JwtPayload, dto: CreateTicketDto) {
    if (currentUser.role !== Role.REQUESTER && currentUser.role !== Role.ADMIN) {
      throw new ForbiddenException("No tienes permisos para crear tickets.");
    }

    const priority = dto.priority ?? TicketPriority.MEDIUM;

    return this.ticketsRepo.create({
      subject: dto.subject,
      description: dto.description,
      priority,
      requesterId: currentUser.sub,
    });
  }

  // ✅ nuevo: listado con paginación + filtros según rol
  async list(currentUser: JwtPayload, query: ListTicketsQueryDto) {
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 20;

    // filtros comunes (permitidos para todos)
    const baseFilters = {
      status: query.status,
      priority: query.priority,
      q: query.q,
    };

    // aplicar restricciones por rol
    if (currentUser.role === Role.REQUESTER) {
      const result = await this.ticketsRepo.findManyPaged(
        { ...baseFilters, requesterId: currentUser.sub },
        { page, pageSize }
      );

      return this.toPageResponse(result, page, pageSize);
    }

    if (currentUser.role === Role.AGENT) {
      const result = await this.ticketsRepo.findManyPaged(
        { ...baseFilters, assigneeId: currentUser.sub },
        { page, pageSize }
      );

      return this.toPageResponse(result, page, pageSize);
    }

    if (currentUser.role === Role.ADMIN) {
      // ADMIN puede filtrar por requesterId/assigneeId
      const result = await this.ticketsRepo.findManyPaged(
        {
          ...baseFilters,
          requesterId: query.requesterId,
          assigneeId: query.assigneeId,
        },
        { page, pageSize }
      );

      return this.toPageResponse(result, page, pageSize);
    }

    throw new ForbiddenException("No tienes permisos para listar tickets.");
  }

  async getById(currentUser: JwtPayload, ticketId: string) {
    const ticket = await this.ticketsRepo.findById(ticketId);
    if (!ticket) throw new NotFoundException("Ticket no encontrado.");

    if (currentUser.role === Role.ADMIN) return ticket;

    if (currentUser.role === Role.REQUESTER) {
      if (ticket.requesterId !== currentUser.sub) {
        throw new ForbiddenException("No tienes permisos para ver este ticket.");
      }
      return ticket;
    }

    if (currentUser.role === Role.AGENT) {
      if (ticket.assigneeId !== currentUser.sub) {
        throw new ForbiddenException("No tienes permisos para ver este ticket.");
      }
      return ticket;
    }

    throw new ForbiddenException("No tienes permisos para ver este ticket.");
  }

  async assign(currentUser: JwtPayload, ticketId: string, dto: AssignTicketDto) {
    if (currentUser.role !== Role.ADMIN) {
      throw new ForbiddenException("Solo un ADMIN puede asignar tickets.");
    }

    const ticket = await this.ticketsRepo.findById(ticketId);
    if (!ticket) throw new NotFoundException("Ticket no encontrado.");

    return this.ticketsRepo.assign(ticketId, dto.assigneeId);
  }

  async take(currentUser: JwtPayload, ticketId: string) {
    if (currentUser.role !== Role.AGENT) {
      throw new ForbiddenException("Solo un AGENT puede tomar tickets.");
    }

    const ticket = await this.ticketsRepo.findById(ticketId);
    if (!ticket) throw new NotFoundException("Ticket no encontrado.");

    if (ticket.assigneeId && ticket.assigneeId !== currentUser.sub) {
      throw new ForbiddenException("Este ticket ya está asignado a otro agente.");
    }

    return this.ticketsRepo.assign(ticketId, currentUser.sub);
  }

  async changeStatus(currentUser: JwtPayload, ticketId: string, dto: ChangeStatusDto) {
    const ticket = await this.ticketsRepo.findById(ticketId);
    if (!ticket) throw new NotFoundException("Ticket no encontrado.");

    if (currentUser.role === Role.ADMIN) {
      return this.ticketsRepo.changeStatus(ticketId, dto.status);
    }

    if (currentUser.role === Role.AGENT) {
      if (ticket.assigneeId !== currentUser.sub) {
        throw new ForbiddenException("Solo puedes cambiar el estado de tickets asignados a ti.");
      }

      if (ticket.status === TicketStatus.CLOSED && dto.status === TicketStatus.OPEN) {
        throw new ForbiddenException("No puedes reabrir un ticket cerrado.");
      }

      return this.ticketsRepo.changeStatus(ticketId, dto.status);
    }

    throw new ForbiddenException("No tienes permisos para cambiar el estado.");
  }

  private toPageResponse(
    result: { items: any[]; total: number },
    page: number,
    pageSize: number
  ) {
    const safePage = Math.max(1, page);
    const safePageSize = Math.min(100, Math.max(1, pageSize));
    const totalPages = Math.max(1, Math.ceil(result.total / safePageSize));

    return {
      items: result.items,
      meta: {
        page: safePage,
        pageSize: safePageSize,
        total: result.total,
        totalPages,
      },
    };
  }
}
