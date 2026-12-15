import 'reflect-metadata'
import { ValidationPipe } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'
import { AppModule } from './app.module'

async function bootstrap() {
  if (process.env.NODE_ENV==='production' && (process.env.JWT_SECRET ?? '').length<32) throw new Error('JWT_SECRET debe tener al menos 32 caracteres en producción.')
  if (process.env.NODE_ENV==='production' && !process.env.SMTP_HOST) throw new Error('Configura SMTP para habilitar la recuperación segura de contraseña en producción.')
  const app = await NestFactory.create(AppModule)
  app.getHttpAdapter().getInstance().set('trust proxy', 1)
  app.setGlobalPrefix('api')
  app.enableCors({ origin: process.env.FRONTEND_ORIGIN?.split(',') ?? true, credentials: true })
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }))
  const swagger = new DocumentBuilder().setTitle('Moda y Caprichos API').setDescription('API REST para la tienda y administración.').setVersion('1.0').addBearerAuth().build()
  SwaggerModule.setup('api/docs', app, SwaggerModule.createDocument(app, swagger))
  await app.listen(Number(process.env.PORT ?? 3001), '0.0.0.0')
}
void bootstrap()
