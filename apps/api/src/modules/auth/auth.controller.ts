import { Body, Controller, HttpCode, HttpStatus, Ip, Post, Res } from "@nestjs/common";
import { type Response } from "express";

import { AuthService } from "./auth.service";
import { CookieService } from "./cookie.service";
import { Public } from "./decorator/public.decorator";
import { LoginDto } from "./dtos/login.dto";
import { RegisterDto } from "./dtos/register.dto";

@Controller("auth")
export class AuthController {
  constructor(
    private readonly service: AuthService,
    private readonly cookieService: CookieService,
  ) {}

  @Public()
  @Post("register")
  @HttpCode(HttpStatus.CREATED)
  async register(@Body() data: RegisterDto) {
    await this.service.register(data);
  }

  @Public()
  @Post("login")
  @HttpCode(HttpStatus.NO_CONTENT)
  async login(@Res({ passthrough: true }) res: Response, @Ip() ip: string, @Body() data: LoginDto) {
    const { accessToken, refreshToken } = await this.service.login(data, ip);
    this.cookieService.addCookies(res, accessToken, refreshToken);
  }
}
