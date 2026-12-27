import { createHash } from "node:crypto";

import { HttpStatus, INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import cookieParser from "cookie-parser";
import request, { type Response } from "supertest";
import type { App } from "supertest/types";

import { AppModule } from "@/app.module";
import { PrismaService } from "@/infra/database/prisma.service";

function getCookie(response: Response, name: string): string {
  const cookie = response.get("Set-Cookie")?.find((c) => c.startsWith(`${name}=`));
  if (!cookie) {
    throw new Error(`Cookie "${name}" is missing from the response (status ${response.status})`);
  }
  return cookie.split(";")[0];
}

function hashCookieValue(cookie: string): string {
  const value = cookie.slice(cookie.indexOf("=") + 1);

  return createHash("sha256").update(value).digest("hex");
}

const clearedAuthCookies = [expect.stringMatching(/^accessToken=;/), expect.stringMatching(/^refreshToken=;/)];

describe("Auth (e2e)", () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    app.use(cookieParser());
    app.enableShutdownHooks();
    await app.init();

    prisma = app.get(PrismaService);
  });

  beforeEach(async () => {
    await prisma.refreshToken.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await app.close();
  });

  it("should register a user and return 201", async () => {
    await request(app.getHttpServer())
      .post("/auth/register")
      .send({
        name: "Test User",
        email: "test@email.com",
        password: "test1234",
      })
      .expect(HttpStatus.CREATED);

    expect(await prisma.user.count()).toBe(1);
  });

  it("should return 409 when registering an email that is already in use", async () => {
    await request(app.getHttpServer()).post("/auth/register").send({
      name: "Test User",
      email: "test@email.com",
      password: "test1234",
    });

    const response = await request(app.getHttpServer())
      .post("/auth/register")
      .send({
        name: "Other Test User",
        email: "test@email.com",
        password: "other1234",
      })
      .expect(HttpStatus.CONFLICT);

    expect(response.body).toMatchObject({ message: "E-mail already registered" });
    expect(await prisma.user.count()).toBe(1);
  });

  it("should set the access and refresh token cookies and return 204 on login", async () => {
    await request(app.getHttpServer()).post("/auth/register").send({
      name: "Test User",
      email: "test@email.com",
      password: "test1234",
    });
    const response = await request(app.getHttpServer())
      .post("/auth/login")
      .send({
        email: "test@email.com",
        password: "test1234",
      })
      .expect(HttpStatus.NO_CONTENT);

    expect(response.get("Set-Cookie")).toEqual(
      expect.arrayContaining([
        expect.stringMatching(/^accessToken=[^;]+/),
        expect.stringMatching(/^refreshToken=[^;]+/),
      ]),
    );
    expect(await prisma.refreshToken.count()).toBe(1);
  });

  it("should return 401 when logging in with a wrong password", async () => {
    await request(app.getHttpServer()).post("/auth/register").send({
      name: "Test User",
      email: "test@email.com",
      password: "test1234",
    });
    const response = await request(app.getHttpServer())
      .post("/auth/login")
      .send({
        email: "test@email.com",
        password: "wrong1234",
      })
      .expect(HttpStatus.UNAUTHORIZED);

    expect(response.body).toMatchObject({ message: "Bad credentials" });
    expect(await prisma.refreshToken.count()).toBe(0);
  });

  it("should return the authenticated user without sensitive data", async () => {
    await request(app.getHttpServer()).post("/auth/register").send({
      name: "Test User",
      email: "test@email.com",
      password: "test1234",
    });
    const agent = request.agent(app.getHttpServer());
    await agent.post("/auth/login").send({
      email: "test@email.com",
      password: "test1234",
    });
    const response = await agent.get("/auth/me").expect(HttpStatus.OK);
    expect(response.body).toMatchObject({ email: "test@email.com" });
    expect(response.body).not.toHaveProperty("password");
    expect(response.body).not.toHaveProperty("passwordHash");
  });

  it("should return 401 when the access token cookie is missing", async () => {
    await request(app.getHttpServer()).get("/auth/me").expect(HttpStatus.UNAUTHORIZED);
  });

  it("should rotate the tokens and revoke the old refresh token", async () => {
    await request(app.getHttpServer()).post("/auth/register").send({
      name: "Test User",
      email: "test@email.com",
      password: "test1234",
    });
    const agent = request.agent(app.getHttpServer());
    const loginResponse = await agent.post("/auth/login").send({
      email: "test@email.com",
      password: "test1234",
    });
    const refreshResponse = await agent.post("/auth/session/refresh").expect(HttpStatus.NO_CONTENT);

    const oldRefreshToken = getCookie(loginResponse, "refreshToken");
    const newRefreshToken = getCookie(refreshResponse, "refreshToken");
    expect(getCookie(refreshResponse, "accessToken")).toMatch(/^accessToken=.+/);
    expect(newRefreshToken).not.toBe(oldRefreshToken);

    const oldRecord = await prisma.refreshToken.findUniqueOrThrow({
      where: { tokenHash: hashCookieValue(oldRefreshToken) },
    });
    const newRecord = await prisma.refreshToken.findUniqueOrThrow({
      where: { tokenHash: hashCookieValue(newRefreshToken) },
    });
    expect(oldRecord.revokedAt).not.toBeNull();
    expect(newRecord.revokedAt).toBeNull();
  });

  it("should return 401 and revoke the whole token family when a refresh token is reused", async () => {
    await request(app.getHttpServer()).post("/auth/register").send({
      name: "Test User",
      email: "test@email.com",
      password: "test1234",
    });
    const agent = request.agent(app.getHttpServer());
    const loginResponse = await agent.post("/auth/login").send({
      email: "test@email.com",
      password: "test1234",
    });
    await agent.post("/auth/session/refresh").expect(HttpStatus.NO_CONTENT);

    const usedRefreshToken = getCookie(loginResponse, "refreshToken");

    await request(app.getHttpServer())
      .post("/auth/session/refresh")
      .set("Cookie", usedRefreshToken)
      .expect(HttpStatus.UNAUTHORIZED);

    const { familyId } = await prisma.refreshToken.findUniqueOrThrow({
      where: { tokenHash: hashCookieValue(usedRefreshToken) },
    });
    const family = await prisma.refreshToken.findMany({ where: { familyId } });
    expect(family).toHaveLength(2);
    family.forEach((token) => expect(token.revokedAt).not.toBeNull());
  });

  it("should clear the cookies and reject the old refresh token after logout", async () => {
    await request(app.getHttpServer()).post("/auth/register").send({
      name: "Test User",
      email: "test@email.com",
      password: "test1234",
    });
    const agent = request.agent(app.getHttpServer());
    const loginResponse = await agent.post("/auth/login").send({
      email: "test@email.com",
      password: "test1234",
    });
    const oldRefreshToken = getCookie(loginResponse, "refreshToken");

    const response = await agent.post("/auth/session/logout").expect(HttpStatus.NO_CONTENT);
    expect(response.get("Set-Cookie")).toEqual(expect.arrayContaining(clearedAuthCookies));

    await request(app.getHttpServer())
      .post("/auth/session/refresh")
      .set("Cookie", oldRefreshToken)
      .expect(HttpStatus.UNAUTHORIZED);
  });

  it("should clear the cookies and revoke every user session on logout-all", async () => {
    const email = "test@email.com";
    await request(app.getHttpServer()).post("/auth/register").send({
      name: "Test User",
      email,
      password: "test1234",
    });
    const agent = request.agent(app.getHttpServer());
    await agent.post("/auth/login").send({
      email,
      password: "test1234",
    });
    await request(app.getHttpServer()).post("/auth/login").send({
      email,
      password: "test1234",
    });

    const response = await agent.post("/auth/session/logout-all").expect(HttpStatus.NO_CONTENT);
    expect(response.get("Set-Cookie")).toEqual(expect.arrayContaining(clearedAuthCookies));

    const { id: userId } = await prisma.user.findUniqueOrThrow({ where: { email } });
    const tokens = await prisma.refreshToken.findMany({ where: { userId } });
    expect(tokens).toHaveLength(2);
    tokens.forEach((token) => expect(token.revokedAt).not.toBeNull());
  });
});
