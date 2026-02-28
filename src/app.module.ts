import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { COM_EXAMPLE_DUBBO_API_PACKAGE_NAME } from './grpc/src/proto/greeter';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { join } from 'node:path';

@Module({
  imports: [
    // 核心修复：在这里注册 gRPC 客户端
    ClientsModule.register([
      {
        // 这里的 name 必须和你在 Controller 中 @Inject() 里的 Token 完全一致！
        name: COM_EXAMPLE_DUBBO_API_PACKAGE_NAME,
        transport: Transport.GRPC,
        options: {
          // 这里是实际的 proto 包名
          package: COM_EXAMPLE_DUBBO_API_PACKAGE_NAME,
          // 指向你的 .proto 文件的物理路径，注意路径层级是否正确
          protoPath: join(__dirname, '../src/proto/greeter.proto'),
          // 如果你是本地起的服务，指明目标地址（如果不配，默认是 localhost:5000）
          url: '192.168.8.205:50051',
        },
      },
    ]),
  ],
  controllers: [AppController],
})
export class AppModule {}
