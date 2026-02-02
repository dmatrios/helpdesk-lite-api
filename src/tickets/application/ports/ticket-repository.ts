import { TicketPriority } from "../../domain/ticket-priority";
import { TicketStatus } from "../../domain/ticket-status";
import { Role } from "../../../users/domain/role";

export type UserSummary = {
  id: string;
  email: string;
  role: Role;
};

export type TicketPublic = {
  id: string;
  subject: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;

  requesterId: string;
  assigneeId: string | null;

  requester?: UserSummary;
  assignee?: UserSummary | null;

  createdAt: Date;
  updatedAt: Date;
};

export type CreateTicketData = {
  subject: string;
  description: string;
  priority: TicketPriority;
  requesterId: string;
};

export type UpdateTicketData = {
  subject?: string;
  description?: string;
  priority?: TicketPriority;
};

export type TicketListFilters = {
  status?: TicketStatus;
  priority?: TicketPriority;
  requesterId?: string;
  assigneeId?: string;
  q?: string;
};

export type PageRequest = {
  page: number;
  pageSize: number;
};

export type PageResult<T> = {
  items: T[];
  total: number;
};

export abstract class TicketRepository {
  abstract create(data: CreateTicketData): Promise<TicketPublic>;
  abstract findById(id: string): Promise<TicketPublic | null>;

  abstract assign(ticketId: string, assigneeId: string | null): Promise<TicketPublic>;
  abstract changeStatus(ticketId: string, status: TicketStatus): Promise<TicketPublic>;
  abstract update(ticketId: string, data: UpdateTicketData): Promise<TicketPublic>;

  // ✅ nuevo: listado paginado + filtros + q (para cualquier rol, según filtros aplicados por service)
  abstract findManyPaged(
    filters: TicketListFilters,
    page: PageRequest
  ): Promise<PageResult<TicketPublic>>;
}
