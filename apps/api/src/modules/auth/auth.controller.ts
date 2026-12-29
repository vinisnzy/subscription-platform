import { Body, Controller, Get, HttpCode, HttpStatus, Ip, Post, Res } from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import type { Response } from "express";

import { AuthService } from "./auth.service";
import { CookieService } from "./cookie.service";
import { Cookie } from "./decorator/cookie.decorator";
import { CurrentUserId } from "./decorator/current-user-id.decorator";
import { Public } from "./decorator/public.decorator";
import { LoginDto } from "./dtos/login.dto";
import { RegisterDto } from "./dtos/register.dto";
import { UserResponseDto } from "./dtos/user-response.dto";
import { UserService } from "./user/user.service";

@Controller("auth")
export class AuthController {
  constructor(
    private readonly service: AuthService,
    private readonly cookieService: CookieService,
    private readonly userService: UserService,
  ) {}

  @Public()
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Post("register")
  @HttpCode(HttpStatus.CREATED)
  async register(@Body() data: RegisterDto) {
    await this.service.register(data);
  }

  @Public()
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Post("login")
  @HttpCode(HttpStatus.NO_CONTENT)
  async login(@Res({ passthrough: true }) res: Response, @Ip() ip: string, @Body() data: LoginDto) {
    const { accessToken, refreshToken } = await this.service.login(data, ip);
    this.cookieService.addCookies(res, accessToken, refreshToken);
  }

  @Get("me")
  @HttpCode(HttpStatus.OK)
  async me(@CurrentUserId() userId: string): Promise<UserResponseDto> {
    return await this.userService.findById(userId);
  }

  @Public()
  @Post("session/refresh")
  @HttpCode(HttpStatus.NO_CONTENT)
  async refresh(
    @Res({ passthrough: true }) res: Response,
    @Cookie("refreshToken") oldRefreshToken: string,
    @Ip() ip: string,
  ) {
    const { accessToken, refreshToken } = await this.service.refresh(oldRefreshToken, ip);
    this.cookieService.addCookies(res, accessToken, refreshToken);
  }

  @Public()
  @Post("session/logout")
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(@Res({ passthrough: true }) res: Response, @Cookie("refreshToken") refreshToken: string) {
    await this.service.logout(refreshToken);
    this.cookieService.clearCookies(res);
  }

  @Public()
  @Post("session/logout-all")
  @HttpCode(HttpStatus.NO_CONTENT)
  async logoutAll(@Res({ passthrough: true }) res: Response, @Cookie("refreshToken") refreshToken: string) {
    await this.service.logoutAll(refreshToken);
    this.cookieService.clearCookies(res);
  }
}
