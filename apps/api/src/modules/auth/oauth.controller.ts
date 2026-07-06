import { Controller, Get, Injectable, Query, Req, Res } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { Request, Response } from "express";

import { AuthService } from "./auth.service";

@Injectable()
export class OAuthClient {
  constructor(
    private readonly configService: ConfigService,
    private readonly authService: AuthService,
  ) {}

  getGoogleRedirectUrl(): string {
    const clientId = this.configService.get<string>("app.googleClientId");
    const redirectUri = `${this.configService.get<string>("app.baseUrl")}/api/v1/auth/oauth/google/callback`;
    const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    url.searchParams.set("client_id", clientId ?? "");
    url.searchParams.set("redirect_uri", redirectUri);
    url.searchParams.set("response_type", "code");
    url.searchParams.set("scope", "openid email profile");
    return url.toString();
  }

  getGitHubRedirectUrl(): string {
    const clientId = this.configService.get<string>("app.githubClientId");
    const redirectUri = `${this.configService.get<string>("app.baseUrl")}/api/v1/auth/oauth/github/callback`;
    const url = new URL("https://github.com/login/oauth/authorize");
    url.searchParams.set("client_id", clientId ?? "");
    url.searchParams.set("redirect_uri", redirectUri);
    url.searchParams.set("scope", "read:user user:email");
    return url.toString();
  }

  async handleGoogleCallback(code: string): Promise<{ redirectUrl: string }> {
    const clientId = this.configService.get<string>("app.googleClientId");
    const clientSecret = this.configService.get<string>(
      "app.googleClientSecret",
    );
    const redirectUri = `${this.configService.get<string>("app.baseUrl")}/api/v1/auth/oauth/google/callback`;

    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId ?? "",
        client_secret: clientSecret ?? "",
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });

    const tokenData = (await tokenRes.json()) as { access_token?: string };
    if (!tokenData.access_token) {
      throw new Error("Google OAuth token exchange failed");
    }

    const profileRes = await fetch(
      "https://www.googleapis.com/oauth2/v2/userinfo",
      { headers: { Authorization: `Bearer ${tokenData.access_token}` } },
    );
    const profile = (await profileRes.json()) as {
      id: string;
      email: string;
      name: string;
      picture: string;
    };

    const { tokens } = await this.authService.findOrCreateSocialUser(
      "google",
      profile.id,
      profile.email,
      profile.name || null,
      profile.picture || null,
    );

    return {
      redirectUrl: `${this.configService.get<string>("app.clientUrl")}/auth/callback?accessToken=${tokens.accessToken}&refreshToken=${tokens.refreshToken}`,
    };
  }

  async handleGitHubCallback(code: string): Promise<{ redirectUrl: string }> {
    const clientId = this.configService.get<string>("app.githubClientId");
    const clientSecret = this.configService.get<string>(
      "app.githubClientSecret",
    );

    const tokenRes = await fetch(
      "https://github.com/login/oauth/access_token",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          client_id: clientId,
          client_secret: clientSecret,
          code,
        }),
      },
    );

    const tokenData = (await tokenRes.json()) as { access_token?: string };
    if (!tokenData.access_token) {
      throw new Error("GitHub OAuth token exchange failed");
    }

    const profileRes = await fetch("https://api.github.com/user", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const profile = (await profileRes.json()) as {
      id: number;
      email: string;
      login: string;
      avatar_url: string;
    };

    let email = profile.email;
    if (!email) {
      const emailsRes = await fetch("https://api.github.com/user/emails", {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      });
      const emails = (await emailsRes.json()) as Array<{
        email: string;
        primary: boolean;
      }>;
      email =
        emails.find((e) => e.primary)?.email ?? `${profile.id}@github.oauth`;
    }

    const { tokens } = await this.authService.findOrCreateSocialUser(
      "github",
      String(profile.id),
      email,
      profile.login || null,
      profile.avatar_url || null,
    );

    return {
      redirectUrl: `${this.configService.get<string>("app.clientUrl")}/auth/callback?accessToken=${tokens.accessToken}&refreshToken=${tokens.refreshToken}`,
    };
  }
}
