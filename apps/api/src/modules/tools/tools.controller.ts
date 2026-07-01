import type { Tool, ToolDetail, ToolListItem } from "@devatlas/types";
import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from "@nestjs/common";

import { ApiKeyGuard } from "../../common/security/api-key.guard";

import { CreateToolDto } from "./dto/create-tool.dto"; // eslint-disable-line @typescript-eslint/consistent-type-imports -- NestJS ValidationPipe requires runtime class
import { ToolQueryDto } from "./dto/tool-query.dto"; // eslint-disable-line @typescript-eslint/consistent-type-imports -- NestJS ValidationPipe requires runtime class
import { UpdateToolDto } from "./dto/update-tool.dto"; // eslint-disable-line @typescript-eslint/consistent-type-imports -- NestJS ValidationPipe requires runtime class
import { ToolsService } from "./tools.service";

@Controller("tools")
export class ToolsController {
  constructor(@Inject(ToolsService) private readonly service: ToolsService) {}

  @Get()
  async list(@Query() query: ToolQueryDto): Promise<{
    data: ToolListItem[];
    meta: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
      hasNextPage: boolean;
      hasPrevPage: boolean;
    };
  }> {
    return this.service.list(query);
  }

  @Get(":slug")
  async get(@Param("slug") slug: string): Promise<ToolDetail> {
    return this.service.get(slug);
  }

  @Post()
  @UseGuards(ApiKeyGuard)
  async create(@Body() dto: CreateToolDto): Promise<ToolDetail> {
    return this.service.create(dto);
  }

  @Put(":slug")
  @UseGuards(ApiKeyGuard)
  async update(
    @Param("slug") slug: string,
    @Body() dto: UpdateToolDto,
  ): Promise<ToolDetail> {
    return this.service.update(slug, dto);
  }

  @Delete(":slug")
  @UseGuards(ApiKeyGuard)
  async remove(@Param("slug") slug: string): Promise<Tool> {
    return this.service.delete(slug);
  }
}
