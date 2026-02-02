"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const app_module_1 = require("./app.module");
const config_1 = require("@nestjs/config");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    const configService = app.get(config_1.ConfigService);
    const port = configService.get('PORT') || 3000;
    const apiPrefix = configService.get('API_PREFIX') || '/api/v1';
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
    }));
    app.setGlobalPrefix(apiPrefix, {
        exclude: [
            { path: 'api/monitoring/(.*)', method: common_1.RequestMethod.ALL },
            { path: 'api/security/(.*)', method: common_1.RequestMethod.ALL },
            { path: 'api/totp(.*)', method: common_1.RequestMethod.ALL },
            { path: 'api/emby-clusters(.*)', method: common_1.RequestMethod.ALL },
            { path: 'api/import/(.*)', method: common_1.RequestMethod.ALL },
            { path: 'api/violations(.*)', method: common_1.RequestMethod.ALL },
            { path: 'api/alerts(.*)', method: common_1.RequestMethod.ALL },
            { path: 'api/notifications(.*)', method: common_1.RequestMethod.ALL },
            { path: 'api/mail/(.*)', method: common_1.RequestMethod.ALL },
            { path: 'api/statistics/(.*)', method: common_1.RequestMethod.ALL },
            { path: 'api/agents(.*)', method: common_1.RequestMethod.ALL },
            { path: 'api/automation/(.*)', method: common_1.RequestMethod.ALL },
            { path: 'api/reports/(.*)', method: common_1.RequestMethod.ALL },
        ],
    });
    app.enableCors({
        origin: true,
        credentials: true,
    });
    const config = new swagger_1.DocumentBuilder()
        .setTitle('Emby Management System API')
        .setDescription('Complete Emby management system with user, agent, wallet, and order management')
        .setVersion('1.0')
        .addBearerAuth()
        .build();
    const document = swagger_1.SwaggerModule.createDocument(app, config);
    swagger_1.SwaggerModule.setup('api/docs', app, document);
    await app.listen(port);
    console.log(`🚀 NestJS Application is running on: http://localhost:${port}`);
    console.log(`📚 API documentation available at: http://localhost:${port}/api/docs`);
    console.log(`🏥 Health check available at: http://localhost:${port}${apiPrefix}/health`);
}
bootstrap();
//# sourceMappingURL=main.js.map