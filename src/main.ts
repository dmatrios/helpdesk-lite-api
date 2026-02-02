import { NestFactory } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common";
import { AppModule } from "./app.module";
import { GlobalHttpExceptionFilter } from "./shared/errors/http-exception.filter";
import { setupSwagger } from "./shared/http/swagger";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Global prefix (client-real API versioning)
  app.setGlobalPrefix("api/v1");

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
      validationError: {
        target: false,
        value: false,
      },
    }),
  );

  app.useGlobalFilters(new GlobalHttpExceptionFilter());

  setupSwagger(app);

  const port = Number(process.env.APP_PORT ?? 3001);
  await app.listen(port);
}

bootstrap();
