import { Injectable } from "@nestjs/common";
import { CookieOptions, Response } from "express";

import { EnvService } from "../../config/env/env.service";

@Injectable()
export class CookieService {
  constructor(private readonly env: EnvService) {}

  addCookies(res: Response, accessToken: string, refreshToken: string) {
    res.cookie("accessToken", accessToken, {
      ...this.base(),
      path: "/",
      maxAge: this.env.get("ACCESS_TOKEN_EXPIRES_IN_MINUTES") * 60 * 1000,
    });
    res.cookie("refreshToken", refreshToken, {
      ...this.base(),
      path: "/auth/refresh",
      maxAge: this.env.get("REFRESH_TOKEN_EXPIRES_IN_DAYS") * 24 * 60 * 60 * 1000,
    });
  }

  clearCookies(res: Response) {
    res.clearCookie("accessToken", { ...this.base(), path: "/" });
    res.clearCookie("refreshToken", { ...this.base(), path: "/auth/refresh" });
  }

  private base(): CookieOptions {
    return {
      httpOnly: true,
      secure: this.env.get("NODE_ENV") === "production",
      sameSite: "lax",
    };
  }
}
