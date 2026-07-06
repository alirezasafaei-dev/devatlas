import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { compare, hash } from "bcryptjs";
import { and, eq, gte } from "drizzle-orm";
import { randomBytes } from "node:crypto";

import { DrizzleService } from "../database/drizzle.service";
import {
  emailVerificationTokens,
  sessions,
  socialAccounts,
  users,
} from "../../db/schema";

import { EmailService } from "./email.service";
import type { RegisterDto } from "./dto/register.dto";
import type { LoginDto } from "./dto/login.dto";

interface JwtPayload {
  sub: string;
  email: string;
  role: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthUser {
  id: string;
  email: string;
  displayName: string | null;
  avatarUrl: string | null;
  role: string;
  emailVerifiedAt: Date | null;
  createdAt: Date;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly drizzle: DrizzleService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly emailService: EmailService,
  ) {}

  async register(
    dto: RegisterDto,
  ): Promise<{ user: AuthUser; tokens: AuthTokens }> {
    const existing = await this.drizzle.db
      .select()
      .from(users)
      .where(eq(users.email, dto.email))
      .limit(1);

    if (existing.length > 0) {
      throw new ConflictException("Email already registered");
    }

    const passwordHash = await hash(dto.password, 12);

    const [user] = await this.drizzle.db
      .insert(users)
      .values({
        email: dto.email,
        passwordHash,
        displayName: dto.displayName ?? null,
      })
      .returning();

    const tokens = await this.generateTokens(user.id, user.email, user.role);
    await this.issueVerificationEmail(user.id, user.email);

    return {
      user: this.mapUser(user),
      tokens,
    };
  }

  async verifyEmail(token: string): Promise<AuthUser> {
    const tokenHash = EmailService.hashToken(token);
    const [record] = await this.drizzle.db
      .select()
      .from(emailVerificationTokens)
      .where(eq(emailVerificationTokens.tokenHash, tokenHash))
      .limit(1);

    if (!record || record.expiresAt < new Date()) {
      throw new BadRequestException("Invalid or expired verification token");
    }

    const [user] = await this.drizzle.db
      .update(users)
      .set({ emailVerifiedAt: new Date() })
      .where(eq(users.id, record.userId))
      .returning();

    if (!user) {
      throw new BadRequestException("User not found");
    }

    await this.drizzle.db
      .delete(emailVerificationTokens)
      .where(eq(emailVerificationTokens.id, record.id));

    return this.mapUser(user);
  }

  async resendVerificationEmail(userId: string): Promise<void> {
    const [user] = await this.drizzle.db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!user) {
      throw new UnauthorizedException("User not found");
    }

    if (user.emailVerifiedAt) {
      throw new BadRequestException("Email already verified");
    }

    await this.issueVerificationEmail(user.id, user.email);
  }

  async login(dto: LoginDto): Promise<{ user: AuthUser; tokens: AuthTokens }> {
    const [user] = await this.drizzle.db
      .select()
      .from(users)
      .where(eq(users.email, dto.email))
      .limit(1);

    if (!user) {
      throw new UnauthorizedException("Invalid email or password");
    }

    const valid = await compare(dto.password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedException("Invalid email or password");
    }

    const tokens = await this.generateTokens(user.id, user.email, user.role);

    return {
      user: this.mapUser(user),
      tokens,
    };
  }

  async logout(refreshToken: string): Promise<void> {
    await this.drizzle.db
      .delete(sessions)
      .where(eq(sessions.refreshToken, refreshToken));
  }

  async refresh(
    refreshToken: string,
  ): Promise<{ user: AuthUser; tokens: AuthTokens }> {
    const [session] = await this.drizzle.db
      .select()
      .from(sessions)
      .where(
        and(
          eq(sessions.refreshToken, refreshToken),
          gte(sessions.expiresAt, new Date()),
        ),
      )
      .limit(1);

    if (!session) {
      throw new UnauthorizedException("Invalid or expired refresh token");
    }

    await this.drizzle.db.delete(sessions).where(eq(sessions.id, session.id));

    const [user] = await this.drizzle.db
      .select()
      .from(users)
      .where(eq(users.id, session.userId))
      .limit(1);

    if (!user) {
      throw new UnauthorizedException("User not found");
    }

    const tokens = await this.generateTokens(user.id, user.email, user.role);

    return {
      user: this.mapUser(user),
      tokens,
    };
  }

  async getMe(userId: string): Promise<AuthUser> {
    const [user] = await this.drizzle.db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!user) {
      throw new UnauthorizedException("User not found");
    }

    return this.mapUser(user);
  }

  async updateProfile(
    userId: string,
    data: { displayName?: string; avatarUrl?: string },
  ): Promise<AuthUser> {
    const [user] = await this.drizzle.db
      .update(users)
      .set({
        displayName: data.displayName,
        avatarUrl: data.avatarUrl,
      })
      .where(eq(users.id, userId))
      .returning();

    return this.mapUser(user);
  }

  async findOrCreateSocialUser(
    provider: string,
    providerId: string,
    email: string,
    displayName: string | null,
    avatarUrl: string | null,
  ): Promise<{ user: AuthUser; tokens: AuthTokens }> {
    const existingAccount = await this.drizzle.db
      .select()
      .from(socialAccounts)
      .where(
        and(
          eq(socialAccounts.provider, provider),
          eq(socialAccounts.providerId, providerId),
        ),
      )
      .limit(1);

    if (existingAccount.length > 0) {
      const [user] = await this.drizzle.db
        .select()
        .from(users)
        .where(eq(users.id, existingAccount[0].userId))
        .limit(1);

      if (!user) {
        throw new InternalServerErrorException("Social account orphaned");
      }

      const tokens = await this.generateTokens(user.id, user.email, user.role);
      return { user: this.mapUser(user), tokens };
    }

    const passwordHash = await hash(randomBytes(32).toString("hex"), 12);

    const [user] = await this.drizzle.db
      .insert(users)
      .values({
        email,
        passwordHash,
        displayName,
        avatarUrl,
        emailVerifiedAt: new Date(),
      })
      .returning();

    await this.drizzle.db.insert(socialAccounts).values({
      userId: user.id,
      provider,
      providerId,
    });

    const tokens = await this.generateTokens(user.id, user.email, user.role);
    return { user: this.mapUser(user), tokens };
  }

  private async issueVerificationEmail(
    userId: string,
    email: string,
  ): Promise<void> {
    const plainToken = randomBytes(32).toString("hex");
    const tokenHash = EmailService.hashToken(plainToken);
    const expiresHours = this.configService.get<number>(
      "app.emailVerificationExpiresHours",
      24,
    );
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + expiresHours);

    await this.drizzle.db
      .delete(emailVerificationTokens)
      .where(eq(emailVerificationTokens.userId, userId));

    await this.drizzle.db.insert(emailVerificationTokens).values({
      userId,
      tokenHash,
      expiresAt,
    });

    const clientUrl = this.configService.get<string>(
      "app.clientUrl",
      "http://localhost:3000",
    );
    const verificationUrl = `${clientUrl}/auth/verify-email?token=${plainToken}`;
    await this.emailService.sendVerificationEmail(email, verificationUrl);
  }

  private async generateTokens(
    userId: string,
    email: string,
    role: string,
  ): Promise<AuthTokens> {
    const payload: JwtPayload = { sub: userId, email, role };

    const accessToken = this.jwtService.sign(payload);

    const refreshToken = randomBytes(48).toString("hex");
    const refreshExpiresInDays = this.configService.get<number>(
      "app.jwtRefreshExpiresInDays",
      7,
    );

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + refreshExpiresInDays);

    await this.drizzle.db.insert(sessions).values({
      userId,
      refreshToken,
      expiresAt,
    });

    return { accessToken, refreshToken };
  }

  private mapUser(user: typeof users.$inferSelect): AuthUser {
    return {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      avatarUrl: user.avatarUrl,
      role: user.role,
      emailVerifiedAt: user.emailVerifiedAt,
      createdAt: user.createdAt,
    };
  }
}
