import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  Query,
  Req,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import type { Request } from "express";

import { OrgService } from "./org.service";
import { CreateOrgDto } from "./dto/create-org.dto";
import { UpdateOrgDto } from "./dto/update-org.dto";
import { InviteMemberDto } from "./dto/invite.dto";

@Controller("orgs")
@UseGuards(AuthGuard("jwt"))
export class OrgController {
  constructor(private readonly orgService: OrgService) {}

  @Post()
  async create(@Req() req: Request, @Body() dto: CreateOrgDto) {
    const userId = (req.user as { sub: string }).sub;
    return this.orgService.create(userId, dto);
  }

  @Get()
  async findAll(@Req() req: Request) {
    const userId = (req.user as { sub: string }).sub;
    return this.orgService.findAll(userId);
  }

  @Get(":slug")
  async findBySlug(@Param("slug") slug: string) {
    return this.orgService.findBySlug(slug);
  }

  @Put(":slug")
  async update(
    @Req() req: Request,
    @Param("slug") slug: string,
    @Body() dto: UpdateOrgDto,
  ) {
    const userId = (req.user as { sub: string }).sub;
    return this.orgService.update(userId, slug, dto);
  }

  @Delete(":slug")
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(@Req() req: Request, @Param("slug") slug: string) {
    const userId = (req.user as { sub: string }).sub;
    await this.orgService.delete(userId, slug);
  }

  @Get(":slug/members")
  async getMembers(@Param("slug") slug: string) {
    return this.orgService.getMembers(slug);
  }

  @Put(":slug/members/:memberId/role")
  async updateMemberRole(
    @Req() req: Request,
    @Param("slug") slug: string,
    @Param("memberId") memberId: string,
    @Body("role") role: "owner" | "admin" | "member",
  ) {
    const userId = (req.user as { sub: string }).sub;
    return this.orgService.updateMemberRole(userId, slug, memberId, role);
  }

  @Delete(":slug/members/:memberId")
  @HttpCode(HttpStatus.NO_CONTENT)
  async removeMember(
    @Req() req: Request,
    @Param("slug") slug: string,
    @Param("memberId") memberId: string,
  ) {
    const userId = (req.user as { sub: string }).sub;
    await this.orgService.removeMember(userId, slug, memberId);
  }

  @Post(":slug/invites")
  async invite(
    @Req() req: Request,
    @Param("slug") slug: string,
    @Body() dto: InviteMemberDto,
  ) {
    const userId = (req.user as { sub: string }).sub;
    return this.orgService.invite(userId, slug, dto);
  }

  @Get(":slug/invites")
  async getInvitations(@Param("slug") slug: string) {
    return this.orgService.getInvitations(slug);
  }

  @Post("invites/:token/accept")
  @HttpCode(HttpStatus.OK)
  async acceptInvite(@Req() req: Request, @Param("token") token: string) {
    const userId = (req.user as { sub: string }).sub;
    return this.orgService.acceptInvitation(token, userId);
  }

  @Post("invites/:token/decline")
  @HttpCode(HttpStatus.OK)
  async declineInvite(@Param("token") token: string) {
    return this.orgService.declineInvitation(token);
  }

  @Get("invites/pending")
  async getPendingInvites(@Req() req: Request) {
    const userId = (req.user as { sub: string }).sub;
    return this.orgService.getUserInvitations(userId);
  }
}
