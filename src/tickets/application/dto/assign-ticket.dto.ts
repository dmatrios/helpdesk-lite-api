import { IsString } from "class-validator";

export class AssignTicketDto {
  @IsString({ message: "assigneeId es obligatorio." })
  assigneeId!: string;
}
