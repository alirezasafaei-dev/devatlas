import { Injectable, UnauthorizedException } from "@nestjs/common";
import type { CanActivate, ExecutionContext } from "@nestjs/common";
import type { ConfigService } from "@nestjs/config";
import type { Request } from "express";

@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(private readonly configService: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const providedKey = request.headers["x-admin-key"];
    const expectedKey = this.configService.get<string>("app.adminKey");

    if (!expectedKey) {
      throw new UnauthorizedException("Admin API key not configured");
    }

    if (!providedKey || providedKey !== expectedKey) {
      throw new UnauthorizedException("Invalid admin API key");
    }

    return true;
  }
}
