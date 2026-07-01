import type { ContentRelation, RelatedContentItem } from "@devatlas/types";
import { Body, Controller, Get, Inject, Param, Post, UseGuards } from "@nestjs/common";

import { ApiKeyGuard } from "../../common/security/api-key.guard";

import { ContentRelationsService } from "./content-relations.service";
import { CreateContentRelationDto } from "./dto/create-content-relation.dto"; // eslint-disable-line @typescript-eslint/consistent-type-imports -- NestJS ValidationPipe requires runtime class

@Controller()
export class ContentRelationsController {
  constructor(
    @Inject(ContentRelationsService)
    private readonly service: ContentRelationsService,
  ) {}

  @Post("content-relations")
  @UseGuards(ApiKeyGuard)
  async create(
    @Body() dto: CreateContentRelationDto,
  ): Promise<ContentRelation> {
    return this.service.create(dto);
  }

  @Get("guides/:id/related")
  async getGuideRelations(
    @Param("id") id: string,
  ): Promise<RelatedContentItem[]> {
    return this.service.getRelatedGuides(id);
  }

  @Get("tools/:id/related")
  async getToolRelations(
    @Param("id") id: string,
  ): Promise<RelatedContentItem[]> {
    return this.service.getRelatedTools(id);
  }
}
