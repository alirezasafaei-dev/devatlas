import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";

import { ApiKeyGuard } from "../../common/security/api-key.guard";

import { CreateGuideDto } from "./dto/create-guide.dto";
import { GuideQueryDto } from "./dto/guide-query.dto";
import { UpdateGuideDto } from "./dto/update-guide.dto";
import { GuidesService } from "./guides.service";

@Controller("guides")
export class GuidesController {
  constructor(@Inject(GuidesService) private readonly service: GuidesService) {}

  @Get()
  findAll(@Query() query: GuideQueryDto) {
    return this.service.findAll(query);
  }

  @Get(":slug")
  findBySlug(@Param("slug") slug: string) {
    return this.service.findBySlug(slug);
  }

  @Post()
  @UseGuards(ApiKeyGuard)
  create(@Body() dto: CreateGuideDto) {
    return this.service.create(dto);
  }

  @Patch(":id")
  @UseGuards(ApiKeyGuard)
  update(@Param("id") id: string, @Body() dto: UpdateGuideDto) {
    return this.service.update(id, dto);
  }

  @Delete(":id")
  @UseGuards(ApiKeyGuard)
  delete(@Param("id") id: string) {
    return this.service.delete(id);
  }
}
