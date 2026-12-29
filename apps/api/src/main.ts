import { Logger } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import cookieParser from "cookie-parser";
import helmet from "helmet";

import { AppModule } from "./app.module";
import { EnvService } from "./config/env/env.service";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const envService = app.get(EnvService);
  app.use(helmet());
  app.use(cookieParser());
  app.enableShutdownHooks();
  await app.listen(envService.get("PORT"));
}
bootstrap().catch((error) => {
  new Logger("Bootstrap").error(error);
  process.exit(1);
});
