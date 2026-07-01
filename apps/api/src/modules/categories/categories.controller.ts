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

import { CategoriesService } from "./categories.service";
import { CategoryQueryDto } from "./dto/category-query.dto"; // eslint-disable-line @typescript-eslint/consistent-type-imports -- NestJS ValidationPipe requires runtime class
import { CreateCategoryDto } from "./dto/create-category.dto"; // eslint-disable-line @typescript-eslint/consistent-type-imports -- NestJS ValidationPipe requires runtime class
import { UpdateCategoryDto } from "./dto/update-category.dto"; // eslint-disable-line @typescript-eslint/consistent-type-imports -- NestJS ValidationPipe requires runtime class

@Controller("categories")
export class CategoriesController {
  constructor(
    @Inject(CategoriesService) private readonly service: CategoriesService,
  ) {}

  @Get()
  async list(@Query() query: CategoryQueryDto) {
    return this.service.list(query);
  }

  @Get(":slug")
  async get(@Param("slug") slug: string) {
    return this.service.get(slug);
  }

  @Post()
  @UseGuards(ApiKeyGuard)
  async create(@Body() dto: CreateCategoryDto) {
    return this.service.create(dto);
  }

  @Put(":slug")
  @UseGuards(ApiKeyGuard)
  async update(@Param("slug") slug: string, @Body() dto: UpdateCategoryDto) {
    return this.service.update(slug, dto);
  }

  @Delete(":slug")
  @UseGuards(ApiKeyGuard)
  async remove(@Param("slug") slug: string) {
    return this.service.delete(slug);
  }
}
