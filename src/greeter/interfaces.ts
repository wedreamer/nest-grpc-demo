// 根据 [cite: 5, 6] 定义 Hello 消息
export interface HelloRequest {
  name: string;
  age: int32;
  hobbies: string[];
}

export interface HelloReply {
  message: string;
  timestamp: number; // int64 在 JS 中通常处理为 number 或 string
  server: string;
}

// 根据 [cite: 9] 定义地址
export interface Address {
  city: string;
  street: string;
  zipCode: string;
}

// 根据 [cite: 7, 8] 定义用户消息
export interface UserRequest {
  userId: number;
}

export interface UserReply {
  userId: number;
  username: string;
  email: string;
  phone: string;
  address: Address;
}

// 简单的 int32 类型别名
type int32 = number;
