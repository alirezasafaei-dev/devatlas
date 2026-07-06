import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { and, eq, sql } from "drizzle-orm";
import { randomBytes } from "node:crypto";

import { DrizzleService } from "../database/drizzle.service";
import { invitations, members, organizations, users } from "../../db/schema";
import type { CreateOrgDto } from "./dto/create-org.dto";
import type { InviteMemberDto } from "./dto/invite.dto";
import type { UpdateOrgDto } from "./dto/update-org.dto";

export type OrgRole = "owner" | "admin" | "member";

@Injectable()
export class OrgService {
  constructor(private readonly drizzle: DrizzleService) {}

  async create(userId: string, dto: CreateOrgDto) {
    const existing = await this.drizzle.db
      .select()
      .from(organizations)
      .where(eq(organizations.slug, dto.slug))
      .limit(1);

    if (existing.length > 0) {
      throw new ConflictException("Organization slug already taken");
    }

    const [org] = await this.drizzle.db
      .insert(organizations)
      .values({
        name: dto.name,
        slug: dto.slug,
        description: dto.description ?? null,
        logoUrl: dto.logoUrl ?? null,
        ownerId: userId,
      })
      .returning();

    await this.drizzle.db.insert(members).values({
      organizationId: org.id,
      userId,
      role: "owner",
      acceptedAt: new Date(),
    });

    return org;
  }

  async findAll(userId: string) {
    return this.drizzle.db
      .select({
        id: organizations.id,
        name: organizations.name,
        slug: organizations.slug,
        description: organizations.description,
        logoUrl: organizations.logoUrl,
        role: members.role,
        createdAt: organizations.createdAt,
      })
      .from(members)
      .innerJoin(organizations, eq(members.organizationId, organizations.id))
      .where(eq(members.userId, userId));
  }

  async findBySlug(slug: string) {
    return this.resolveOrgBySlug(slug);
  }

  async findBySlugForMember(userId: string, slug: string) {
    const org = await this.resolveOrgBySlug(slug);
    await this.assertMember(userId, org.id);

    const role = await this.getMemberRole(userId, org.id);

    return {
      ...org,
      role,
    };
  }

  async update(userId: string, slug: string, dto: UpdateOrgDto) {
    const org = await this.findBySlug(slug);
    await this.assertRole(userId, org.id, ["owner", "admin"]);

    const settings = org.settings ?? {};

    const [updated] = await this.drizzle.db
      .update(organizations)
      .set({
        name: dto.name,
        description: dto.description,
        logoUrl: dto.logoUrl,
        settings: {
          ...settings,
          ...(dto.allowInvites !== undefined
            ? { allowInvites: dto.allowInvites }
            : {}),
          ...(dto.requireAdminApproval !== undefined
            ? { requireAdminApproval: dto.requireAdminApproval }
            : {}),
        },
      })
      .where(eq(organizations.id, org.id))
      .returning();

    return updated;
  }

  async delete(userId: string, slug: string) {
    const org = await this.findBySlug(slug);
    await this.assertRole(userId, org.id, ["owner"]);

    await this.drizzle.db
      .delete(organizations)
      .where(eq(organizations.id, org.id));
  }

  async getMembers(userId: string, orgSlug: string) {
    const org = await this.resolveOrgBySlug(orgSlug);
    await this.assertMember(userId, org.id);

    return this.drizzle.db
      .select({
        id: members.id,
        userId: members.userId,
        email: users.email,
        displayName: users.displayName,
        avatarUrl: users.avatarUrl,
        role: members.role,
        acceptedAt: members.acceptedAt,
        createdAt: members.createdAt,
      })
      .from(members)
      .innerJoin(users, eq(members.userId, users.id))
      .where(eq(members.organizationId, org.id))
      .orderBy(members.createdAt);
  }

  async updateMemberRole(
    userId: string,
    orgSlug: string,
    memberId: string,
    role: OrgRole,
  ) {
    const org = await this.findBySlug(orgSlug);
    await this.assertRole(userId, org.id, ["owner"]);

    const [member] = await this.drizzle.db
      .select()
      .from(members)
      .where(eq(members.id, memberId))
      .limit(1);

    if (!member) throw new NotFoundException("Member not found");
    if (member.role === "owner") {
      throw new BadRequestException("Cannot change owner role");
    }

    const [updated] = await this.drizzle.db
      .update(members)
      .set({ role })
      .where(eq(members.id, memberId))
      .returning();

    return updated;
  }

  async removeMember(userId: string, orgSlug: string, memberId: string) {
    const org = await this.findBySlug(orgSlug);
    await this.assertRole(userId, org.id, ["owner", "admin"]);

    const [member] = await this.drizzle.db
      .select()
      .from(members)
      .where(eq(members.id, memberId))
      .limit(1);

    if (!member) throw new NotFoundException("Member not found");
    if (member.role === "owner") {
      throw new BadRequestException("Cannot remove owner");
    }

    await this.drizzle.db.delete(members).where(eq(members.id, memberId));
  }

  async invite(userId: string, orgSlug: string, dto: InviteMemberDto) {
    const org = await this.findBySlug(orgSlug);

    const canInvite =
      org.settings?.allowInvites !== false ||
      (await this.hasRole(userId, org.id, ["owner", "admin"]));

    if (!canInvite) {
      const role = await this.getMemberRole(userId, org.id);
      if (!role || !["owner", "admin"].includes(role)) {
        throw new ForbiddenException("Not allowed to invite members");
      }
    }

    const targetUser = await this.drizzle.db
      .select()
      .from(users)
      .where(eq(users.email, dto.email))
      .limit(1);

    if (targetUser.length > 0) {
      const existingMember = await this.drizzle.db
        .select()
        .from(members)
        .where(
          and(
            eq(members.organizationId, org.id),
            eq(members.userId, targetUser[0].id),
          ),
        )
        .limit(1);

      if (existingMember.length > 0) {
        throw new ConflictException("User is already a member");
      }

      await this.drizzle.db.insert(members).values({
        organizationId: org.id,
        userId: targetUser[0].id,
        role: dto.role ?? "member",
        invitedBy: userId,
        acceptedAt: new Date(),
      });

      return { message: "Member added" };
    }

    const existingInvite = await this.drizzle.db
      .select()
      .from(invitations)
      .where(
        and(
          eq(invitations.organizationId, org.id),
          eq(invitations.email, dto.email),
          sql`${invitations.acceptedAt} IS NULL`,
          sql`${invitations.expiresAt} > NOW()`,
        ),
      )
      .limit(1);

    if (existingInvite.length > 0) {
      throw new ConflictException("Invitation already pending");
    }

    const token = randomBytes(32).toString("hex");
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await this.drizzle.db.insert(invitations).values({
      organizationId: org.id,
      email: dto.email,
      role: dto.role ?? "member",
      token,
      invitedBy: userId,
      expiresAt,
    });

    return { message: "Invitation sent", token };
  }

  async getInvitations(userId: string, orgSlug: string) {
    const org = await this.resolveOrgBySlug(orgSlug);
    await this.assertRole(userId, org.id, ["owner", "admin"]);

    return this.drizzle.db
      .select()
      .from(invitations)
      .where(
        and(
          eq(invitations.organizationId, org.id),
          sql`${invitations.acceptedAt} IS NULL`,
        ),
      )
      .orderBy(invitations.createdAt);
  }

  async acceptInvitation(token: string, userId: string) {
    const [invite] = await this.drizzle.db
      .select()
      .from(invitations)
      .where(
        and(
          eq(invitations.token, token),
          sql`${invitations.acceptedAt} IS NULL`,
          sql`${invitations.expiresAt} > NOW()`,
        ),
      )
      .limit(1);

    if (!invite) throw new BadRequestException("Invalid or expired invitation");

    const [user] = await this.drizzle.db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!user || user.email !== invite.email) {
      throw new ForbiddenException("This invitation is for a different email");
    }

    await this.drizzle.db
      .update(invitations)
      .set({ acceptedAt: new Date() })
      .where(eq(invitations.id, invite.id));

    await this.drizzle.db.insert(members).values({
      organizationId: invite.organizationId,
      userId,
      role: invite.role,
      acceptedAt: new Date(),
    });

    return { message: "Invitation accepted" };
  }

  async declineInvitation(token: string) {
    const [invite] = await this.drizzle.db
      .select()
      .from(invitations)
      .where(eq(invitations.token, token))
      .limit(1);

    if (!invite) throw new BadRequestException("Invitation not found");

    await this.drizzle.db
      .delete(invitations)
      .where(eq(invitations.id, invite.id));

    return { message: "Invitation declined" };
  }

  async getUserInvitations(userId: string) {
    const [user] = await this.drizzle.db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!user) throw new NotFoundException("User not found");

    return this.drizzle.db
      .select({
        id: invitations.id,
        organizationId: invitations.organizationId,
        organizationName: organizations.name,
        organizationSlug: organizations.slug,
        role: invitations.role,
        invitedAt: invitations.createdAt,
        expiresAt: invitations.expiresAt,
        token: invitations.token,
      })
      .from(invitations)
      .innerJoin(
        organizations,
        eq(invitations.organizationId, organizations.id),
      )
      .where(
        and(
          eq(invitations.email, user.email),
          sql`${invitations.acceptedAt} IS NULL`,
          sql`${invitations.expiresAt} > NOW()`,
        ),
      );
  }

  private async resolveOrgBySlug(slug: string) {
    const [org] = await this.drizzle.db
      .select()
      .from(organizations)
      .where(eq(organizations.slug, slug))
      .limit(1);

    if (!org) throw new NotFoundException("Organization not found");
    return org;
  }

  private async assertMember(userId: string, orgId: string) {
    const role = await this.getMemberRole(userId, orgId);
    if (!role) {
      throw new ForbiddenException("Not a member of this organization");
    }
  }

  private async assertRole(
    userId: string,
    orgId: string,
    allowedRoles: string[],
  ) {
    const [member] = await this.drizzle.db
      .select()
      .from(members)
      .where(and(eq(members.userId, userId), eq(members.organizationId, orgId)))
      .limit(1);

    if (!member || !allowedRoles.includes(member.role)) {
      throw new ForbiddenException("Insufficient permissions");
    }
  }

  private async hasRole(
    userId: string,
    orgId: string,
    roles: string[],
  ): Promise<boolean> {
    const [member] = await this.drizzle.db
      .select()
      .from(members)
      .where(and(eq(members.userId, userId), eq(members.organizationId, orgId)))
      .limit(1);

    return !!member && roles.includes(member.role);
  }

  private async getMemberRole(
    userId: string,
    orgId: string,
  ): Promise<string | null> {
    const [member] = await this.drizzle.db
      .select()
      .from(members)
      .where(and(eq(members.userId, userId), eq(members.organizationId, orgId)))
      .limit(1);

    return member?.role ?? null;
  }
}
