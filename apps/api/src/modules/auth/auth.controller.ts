import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Put,
  Query,
  Req,
  Res,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import type { Request, Response } from "express";

import { AuthService } from "./auth.service";
import { LoginDto } from "./dto/login.dto";
import { RefreshDto } from "./dto/refresh.dto";
import { RegisterDto } from "./dto/register.dto";
import { UpdateProfileDto } from "./dto/update-profile.dto";
import { VerifyEmailDto } from "./dto/verify-email.dto";
import { OAuthClient } from "./oauth.controller";

@Controller("auth")
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly oauthClient: OAuthClient,
  ) {}

  @Post("register")
  async register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post("login")
  @HttpCode(HttpStatus.OK)
  async login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Post("logout")
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(@Body() dto: RefreshDto) {
    await this.authService.logout(dto.refreshToken);
  }

  @Post("refresh")
  @HttpCode(HttpStatus.OK)
  async refresh(@Body() dto: RefreshDto) {
    return this.authService.refresh(dto.refreshToken);
  }

  @Post("verify-email")
  @HttpCode(HttpStatus.OK)
  async verifyEmail(@Body() dto: VerifyEmailDto) {
    const user = await this.authService.verifyEmail(dto.token);
    return { user };
  }

  @Post("resend-verification")
  @UseGuards(AuthGuard("jwt"))
  @HttpCode(HttpStatus.NO_CONTENT)
  async resendVerification(@Req() req: Request) {
    const userId = (req.user as { sub: string }).sub;
    await this.authService.resendVerificationEmail(userId);
  }

  @Get("me")
  @UseGuards(AuthGuard("jwt"))
  async getMe(@Req() req: Request) {
    const userId = (req.user as { sub: string }).sub;
    return this.authService.getMe(userId);
  }

  @Put("me")
  @UseGuards(AuthGuard("jwt"))
  async updateProfile(@Req() req: Request, @Body() dto: UpdateProfileDto) {
    const userId = (req.user as { sub: string }).sub;
    return this.authService.updateProfile(userId, dto);
  }

  @Get("oauth/google")
  @HttpCode(HttpStatus.FOUND)
  async googleOAuth(@Res() res: Response) {
    return res.redirect(this.oauthClient.getGoogleRedirectUrl());
  }

  @Get("oauth/google/callback")
  async googleCallback(@Query("code") code: string, @Res() res: Response) {
    const { redirectUrl } = await this.oauthClient.handleGoogleCallback(code);
    return res.redirect(redirectUrl);
  }

  @Get("oauth/github")
  @HttpCode(HttpStatus.FOUND)
  async githubOAuth(@Res() res: Response) {
    return res.redirect(this.oauthClient.getGitHubRedirectUrl());
  }

  @Get("oauth/github/callback")
  async githubCallback(@Query("code") code: string, @Res() res: Response) {
    const { redirectUrl } = await this.oauthClient.handleGitHubCallback(code);
    return res.redirect(redirectUrl);
  }
}
