import 'reflect-metadata';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module.js';
async function bootstrap() {
    const app = await NestFactory.create(AppModule);
    const webOrigin = process.env.WEB_ORIGIN ?? 'http://localhost:5173';
    const allowedOrigins = webOrigin.split(',').map((origin) => origin.trim()).filter(Boolean);
    app.setGlobalPrefix('api');
    app.enableCors({
        origin: (origin, callback) => {
            const isDesktopFileOrigin = !origin || origin.startsWith('file://');
            if (isDesktopFileOrigin || allowedOrigins.includes(origin)) {
                callback(null, true);
                return;
            }
            callback(new Error(`CORS origin not allowed: ${origin}`));
        },
        credentials: true
    });
    app.useGlobalPipes(new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidUnknownValues: false
    }));
    if (process.env.NODE_ENV !== 'production' || process.env.ENABLE_SWAGGER === 'true') {
        const config = new DocumentBuilder()
            .setTitle('HubERP Web API')
            .setDescription('On-prem multi-user ERP REST API')
            .setVersion('1.0.0')
            .addBearerAuth()
            .build();
        const document = SwaggerModule.createDocument(app, config);
        SwaggerModule.setup('docs', app, document);
    }
    await app.listen(Number(process.env.PORT ?? 3000), '0.0.0.0');
}
void bootstrap();
