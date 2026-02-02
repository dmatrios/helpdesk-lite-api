import { plainToInstance } from "class-transformer";
import { IsEnum, IsInt, IsNotEmpty, IsString, Min, validateSync } from "class-validator";

export enum NodeEnv {
  Development = "development",
  Test = "test",
  Production = "production",
}

class EnvVars {
  @IsEnum(NodeEnv)
  NODE_ENV!: NodeEnv;

  @IsInt()
  @Min(1)
  APP_PORT!: number;

  @IsString()
  @IsNotEmpty()
  APP_NAME!: string;

  @IsString()
  @IsNotEmpty()
  DATABASE_URL!: string;
}

export function validateEnv(config: Record<string, unknown>) {
  const validated = plainToInstance(EnvVars, {
    NODE_ENV: config.NODE_ENV,
    APP_PORT: Number(config.APP_PORT),
    APP_NAME: config.APP_NAME,
    DATABASE_URL: config.DATABASE_URL,
  });

  const errors = validateSync(validated, { whitelist: true, forbidUnknownValues: true });
  if (errors.length > 0) {
    const formatted = errors.map((e) => ({
      key: e.property,
      constraints: e.constraints,
    }));
    throw new Error(`Invalid environment variables: ${JSON.stringify(formatted)}`);
  }

  return validated;
}
