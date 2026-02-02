import { IsEnum } from "class-validator";
import { TicketStatus } from "../../domain/ticket-status";

export class ChangeStatusDto {
  @IsEnum(TicketStatus, { message: "El estado no es válido." })
  status!: TicketStatus;
}
