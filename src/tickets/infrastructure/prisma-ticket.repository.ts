import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../shared/database/prisma.service";
import { TicketStatus } from "../domain/ticket-status";
import {
  CreateTicketData,
  PageRequest,
  PageResult,
  TicketListFilters,
  TicketPublic,
  TicketRepository,
  UpdateTicketData,
} from "../application/ports/ticket-repository";

@Injectable()
export class PrismaTicketRepository implements TicketRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateTicketData): Promise<TicketPublic> {
    const ticket = await this.prisma.ticket.create({
      data: {
        subject: data.subject,
        description: data.description,
        priority: data.priority as any,
        requesterId: data.requesterId,
      },
      select: this.publicSelect(),
    });

    return ticket as unknown as TicketPublic;
  }

  async findById(id: string): Promise<TicketPublic | null> {
    const ticket = await this.prisma.ticket.findUnique({
      where: { id },
      select: this.publicSelect(),
    });

    return (ticket as unknown as TicketPublic) ?? null;
  }

  async assign(ticketId: string, assigneeId: string | null): Promise<TicketPublic> {
    const ticket = await this.prisma.ticket.update({
      where: { id: ticketId },
      data: { assigneeId },
      select: this.publicSelect(),
    });

    return ticket as unknown as TicketPublic;
  }

  async changeStatus(ticketId: string, status: TicketStatus): Promise<TicketPublic> {
    const ticket = await this.prisma.ticket.update({
      where: { id: ticketId },
      data: { status: status as any },
      select: this.publicSelect(),
    });

    return ticket as unknown as TicketPublic;
  }

  async update(ticketId: string, data: UpdateTicketData): Promise<TicketPublic> {
    const ticket = await this.prisma.ticket.update({
      where: { id: ticketId },
      data: {
        subject: data.subject,
        description: data.description,
        priority: data.priority ? (data.priority as any) : undefined,
      },
      select: this.publicSelect(),
    });

    return ticket as unknown as TicketPublic;
  }

  async findManyPaged(
    filters: TicketListFilters,
    pageReq: PageRequest
  ): Promise<PageResult<TicketPublic>> {
    const page = Math.max(1, pageReq.page);
    const pageSize = Math.min(100, Math.max(1, pageReq.pageSize));
    const skip = (page - 1) * pageSize;
    const take = pageSize;

    const where = this.buildWhere(filters);

    const [total, items] = await Promise.all([
      this.prisma.ticket.count({ where }),
      this.prisma.ticket.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take,
        select: this.publicSelect(),
      }),
    ]);

    return {
      total,
      items: items as unknown as TicketPublic[],
    };
  }

  private buildWhere(filters: TicketListFilters) {
    const and: any[] = [];

    if (filters.status) and.push({ status: filters.status as any });
    if (filters.priority) and.push({ priority: filters.priority as any });
    if (filters.requesterId) and.push({ requesterId: filters.requesterId });
    if (filters.assigneeId) and.push({ assigneeId: filters.assigneeId });

    const q = (filters.q ?? "").trim();
    if (q.length > 0) {
      // MySQL suele ser case-insensitive por collation, evitamos `mode: 'insensitive'` por tipos
      and.push({
        OR: [
          { subject: { contains: q } },
          { description: { contains: q } },
        ],
      });
    }

    if (and.length === 0) return {};
    return { AND: and };
  }

  private publicSelect() {
    return {
      id: true,
      subject: true,
      description: true,
      status: true,
      priority: true,
      requesterId: true,
      assigneeId: true,
      createdAt: true,
      updatedAt: true,

      requester: {
        select: {
          id: true,
          email: true,
          role: true,
        },
      },
      assignee: {
        select: {
          id: true,
          email: true,
          role: true,
        },
      },
    };
  }
}
