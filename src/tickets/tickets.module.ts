import { Module } from "@nestjs/common";

import { TicketRepository } from "./application/ports/ticket-repository";
import { PrismaTicketRepository } from "./infrastructure/prisma-ticket.repository";
import { TicketsService } from "./application/tickets.service";
import { TicketsController } from "./presentation/tickets.controller";

@Module({
  controllers: [TicketsController],
  providers: [
    TicketsService,
    PrismaTicketRepository,
    {
      provide: TicketRepository,
      useExisting: PrismaTicketRepository,
    },
  ],
  exports: [TicketRepository, TicketsService],
})
export class TicketsModule {}
