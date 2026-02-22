import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // para el prifijo global en las rutas de la api
  app.setGlobalPrefix('api/v2')

  // para utilizar globalmente los pipe de validación
  app.useGlobalPipes( 
  new ValidationPipe({ 
    whitelist: true,
    forbidNonWhitelisted: true,
  })
);
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
