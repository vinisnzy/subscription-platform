import { Body, Controller, HttpCode, HttpStatus, Ip, Post } from "@nestjs/common";
import { type LoginResponse } from "@subscription-platform/schemas";

import { AuthService } from "./auth.service";
import { LoginDto } from "./dtos/login.dto";
import { RegisterDto } from "./dtos/register.dto";

@Controller("auth")
export class AuthController {
  constructor(private readonly service: AuthService) {}

  @Post("register")
  @HttpCode(HttpStatus.CREATED)
  async register(@Body() data: RegisterDto) {
    await this.service.register(data);
  }

  @Post("login")
  @HttpCode(HttpStatus.OK)
  async login(@Ip() ip: string, @Body() data: LoginDto): Promise<LoginResponse> {
    return await this.service.login(data, ip);
  }
}
