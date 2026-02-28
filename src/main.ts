import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { MicroserviceOptions } from '@nestjs/microservices';
import { grpcClientOptions } from './grpc.options';

async function bootstrap() {
  // 1. 先创建一个标准的 HTTP 应用（底层默认是 Express）
  const app = await NestFactory.create(AppModule);

  // 2. 将 gRPC 作为微服务连接到这个 HTTP 应用实例上
  app.connectMicroservice<MicroserviceOptions>(grpcClientOptions);

  // 3. 启动所有挂载的微服务（即启动 gRPC 监听）
  await app.startAllMicroservices();

  // 4. 启动 HTTP 服务，监听指定的 HTTP 端口（例如 3000）
  await app.listen(3000);

  console.log('🚀 HTTP Server is listening on http://localhost:3000');
  console.log(
    '🚀 gRPC Service is listening on 0.0.0.0:50051 (or your configured port)',
  );
}
bootstrap();
