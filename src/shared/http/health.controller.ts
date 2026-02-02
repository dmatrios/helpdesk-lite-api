import { Body, Controller, Get, Post } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { IsInt, IsNotEmpty, IsString, Min } from "class-validator";

class EchoDto {
  @IsString()
  @IsNotEmpty()
  message!: string;

  @IsInt()
  @Min(1)
  times!: number;
}

@ApiTags("health")
@Controller("health")
export class HealthController {
  @Get()
  getHealth() {
    return {
      success: true,
      data: {
        status: "ok",
        service: "helpdesk-lite-api",
      },
    };
  }

  @Post("echo")
  echo(@Body() dto: EchoDto) {
    return {
      success: true,
      data: {
        repeated: Array.from({ length: dto.times }).map(() => dto.message),
      },
    };
  }
}
