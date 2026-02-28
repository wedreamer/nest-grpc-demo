import { Controller, Get, Inject, OnModuleInit } from '@nestjs/common';
import {
  ClientGrpc,
  GrpcMethod,
  GrpcStreamMethod,
} from '@nestjs/microservices';
import { firstValueFrom, Observable, Subject } from 'rxjs';
import {
  HelloRequest,
  HelloReply,
  UserRequest,
  UserReply,
} from './greeter/interfaces';
import {
  COM_EXAMPLE_DUBBO_API_PACKAGE_NAME,
  GREETER_SERVICE_NAME,
  GreeterServiceClient,
} from './grpc/src/proto/greeter';
import { Metadata } from '@grpc/grpc-js';

@Controller()
export class AppController implements OnModuleInit {
  // 声明强类型的 Service 实例
  private greeterService: GreeterServiceClient;

  // 这里的 Token 对应你在 ClientsModule.register 中配置的 name
  constructor(
    @Inject(COM_EXAMPLE_DUBBO_API_PACKAGE_NAME) private client: ClientGrpc,
  ) {}

  onModuleInit() {
    // 挂载实例
    this.greeterService =
      this.client.getService<GreeterServiceClient>(GREETER_SERVICE_NAME);
  }

  @Get('hello')
  async targetSayHello() {
    // 1. 初始化 Metadata（如果生成代码里要求传，则必须实例化一个）
    const meta = new Metadata();
    // meta.add('x-trace-id', 'your-trace-id-here'); // 可以轻松传递分布式追踪的 Header

    // 2. 发起调用。使用 firstValueFrom 将 RxJS Observable 转换为 Promise 方便 await
    const response = await firstValueFrom(
      this.greeterService.sayHello(
        { name: 'NestJS Client', age: 18, hobbies: ['Coding'] }, // 完美参数提示
        meta,
      ),
    );

    return response;
  }

  /**
   * 1. 简单 RPC: SayHello
   */
  @GrpcMethod('GreeterService', 'SayHello')
  sayHello(data: HelloRequest): HelloReply {
    console.log('Received SayHello:', data);
    return {
      message: `Hello, ${data.name}!`,
      timestamp: Date.now(),
      server: 'NestJS-Server',
    };
  }

  /**
   * 2. 服务端流式 RPC: SayHelloServerStream [cite: 3]
   * 服务端返回一个 Observable，发送多条数据给客户端
   */
  @GrpcMethod('GreeterService', 'SayHelloServerStream')
  sayHelloServerStream(data: HelloRequest): Observable<HelloReply> {
    console.log('Received ServerStream Request:', data);
    const subject = new Subject<HelloReply>();

    let count = 0;
    const interval = setInterval(() => {
      count++;
      subject.next({
        message: `Stream Message #${count} for ${data.name}`,
        timestamp: Date.now(),
        server: 'NestJS-Stream',
      });

      if (count >= 5) {
        // 发送5条后结束
        clearInterval(interval);
        subject.complete();
      }
    }, 500);

    return subject.asObservable();
  }

  /**
   * 3. 客户端流式 RPC: SayHelloClientStream [cite: 3]
   * 接收一个 Observable，处理完所有数据后返回单个结果
   */
  @GrpcStreamMethod('GreeterService', 'SayHelloClientStream')
  sayHelloClientStream(
    data$: Observable<HelloRequest>,
  ): Observable<HelloReply> {
    const subject = new Subject<HelloReply>();

    const names: string[] = [];

    // 订阅客户端发来的流
    data$.subscribe({
      next: (item) => {
        console.log('Client Stream Item:', item.name);
        names.push(item.name);
      },
      complete: () => {
        // 当客户端发送完毕，返回汇总消息
        subject.next({
          message: `Received names: ${names.join(', ')}`,
          timestamp: Date.now(),
          server: 'NestJS-Collector',
        });
        subject.complete();
      },
    });

    return subject.asObservable();
  }

  /**
   * 4. 双向流式 RPC: SayHelloBidirectionalStream [cite: 4]
   * 接收流，同时返回流 (Ping-Pong 模式)
   */
  @GrpcStreamMethod('GreeterService', 'SayHelloBidirectionalStream')
  sayHelloBidirectionalStream(
    data$: Observable<HelloRequest>,
  ): Observable<HelloReply> {
    const subject = new Subject<HelloReply>();

    data$.subscribe({
      next: (item) => {
        console.log('Bidi Stream received:', item.name);
        // 每收到一条，回复一条
        subject.next({
          message: `Echo: ${item.name}`,
          timestamp: Date.now(),
          server: 'NestJS-Bidi',
        });
      },
      complete: () => {
        subject.complete();
      },
    });

    return subject.asObservable();
  }

  /**
   * 5. 获取用户信息: GetUserInfo [cite: 4]
   */
  @GrpcMethod('GreeterService', 'GetUserInfo')
  getUserInfo(data: UserRequest): UserReply {
    // 模拟数据库查询
    return {
      userId: data.userId,
      username: 'nestjs_user',
      email: 'user@example.com',
      phone: '123-456-7890',
      address: {
        city: 'Shanghai',
        street: 'Nanjing Road',
        zipCode: '200000',
      },
    };
  }
}
