import { NestFactory } from '@nestjs/core';
import { ValidationPipe, RequestMethod } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  const configService = app.get(ConfigService);
  const port = configService.get('PORT') || 3000;
  const apiPrefix = configService.get('API_PREFIX') || '/api/v1';

  // Global validation pipe
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }));

  // API prefix (exclude certain paths that already have /api prefix)
  app.setGlobalPrefix(apiPrefix, {
    exclude: [
      { path: 'api/monitoring/(.*)', method: RequestMethod.ALL },
      { path: 'api/security/(.*)', method: RequestMethod.ALL },
      { path: 'api/totp(.*)', method: RequestMethod.ALL },
      { path: 'api/emby-clusters(.*)', method: RequestMethod.ALL },
      { path: 'api/import/(.*)', method: RequestMethod.ALL },
      { path: 'api/violations(.*)', method: RequestMethod.ALL },
      { path: 'api/alerts(.*)', method: RequestMethod.ALL },
      { path: 'api/notifications(.*)', method: RequestMethod.ALL },
      { path: 'api/mail/(.*)', method: RequestMethod.ALL },
      { path: 'api/statistics/(.*)', method: RequestMethod.ALL },
      { path: 'api/agents(.*)', method: RequestMethod.ALL },
      { path: 'api/automation/(.*)', method: RequestMethod.ALL },
      { path: 'api/reports/(.*)', method: RequestMethod.ALL },
    ],
  });

  // CORS
  app.enableCors({
    origin: true,
    credentials: true,
  });

  // Swagger documentation
  const config = new DocumentBuilder()
    .setTitle('Emby Management System API')
    .setDescription('Complete Emby management system with user, agent, wallet, and order management')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  await app.listen(port);
  
  console.log(`🚀 NestJS Application is running on: http://localhost:${port}`);
  console.log(`📚 API documentation available at: http://localhost:${port}/api/docs`);
  console.log(`🏥 Health check available at: http://localhost:${port}${apiPrefix}/health`);
}

bootstrap();
