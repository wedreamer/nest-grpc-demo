import { GrpcOptions, Transport } from '@nestjs/microservices';
import { join } from 'node:path';
import { ReflectionService } from '@grpc/reflection';

export const grpcClientOptions: GrpcOptions = {
  transport: Transport.GRPC,
  options: {
    url: '0.0.0.0:50051', // 服务运行端口
    package: 'com.example.dubbo.api', // 对应 proto 中的 package
    protoPath: join(__dirname, './proto/greeter.proto'), // 指向 proto 文件
    onLoadPackageDefinition: (pkg, server) => {
      new ReflectionService(pkg).addToServer(server);
    },
  },
};
