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

import { CreateTagDto } from "./dto/create-tag.dto"; // eslint-disable-line @typescript-eslint/consistent-type-imports -- NestJS ValidationPipe requires runtime class
import { TagQueryDto } from "./dto/tag-query.dto"; // eslint-disable-line @typescript-eslint/consistent-type-imports -- NestJS ValidationPipe requires runtime class
import { UpdateTagDto } from "./dto/update-tag.dto"; // eslint-disable-line @typescript-eslint/consistent-type-imports -- NestJS ValidationPipe requires runtime class
import { TagsService } from "./tags.service";

@Controller("tags")
export class TagsController {
  constructor(@Inject(TagsService) private readonly service: TagsService) {}

  @Get()
  async list(@Query() query: TagQueryDto) {
    return this.service.list(query);
  }

  @Get(":slug")
  async get(@Param("slug") slug: string) {
    return this.service.get(slug);
  }

  @Post()
  @UseGuards(ApiKeyGuard)
  async create(@Body() dto: CreateTagDto) {
    return this.service.create(dto);
  }

  @Put(":slug")
  @UseGuards(ApiKeyGuard)
  async update(@Param("slug") slug: string, @Body() dto: UpdateTagDto) {
    return this.service.update(slug, dto);
  }

  @Delete(":slug")
  @UseGuards(ApiKeyGuard)
  async remove(@Param("slug") slug: string) {
    return this.service.delete(slug);
  }
}
