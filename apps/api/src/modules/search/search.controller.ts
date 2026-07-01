import type { SearchResponse } from "@devatlas/types";
import { Body, Controller, Inject, Post, UseGuards } from "@nestjs/common";

import { ApiKeyGuard } from "../../common/security/api-key.guard";
import { RateLimit } from "../../common/security/rate-limit.decorator";
import { RateLimitGuard } from "../../common/security/rate-limit.guard";

import { SearchRequestDto } from "./dto/search-request.dto"; // eslint-disable-line @typescript-eslint/consistent-type-imports -- NestJS ValidationPipe requires runtime class
import { SearchIndexingService } from "./search-indexing.service";
import { SearchService } from "./search.service";

@Controller("search")
@UseGuards(RateLimitGuard)
@RateLimit({ bucket: "search" })
export class SearchController {
  constructor(
    @Inject(SearchService) private readonly service: SearchService,
    @Inject(SearchIndexingService) private readonly indexingService: SearchIndexingService,
  ) {}

  @Post()
  @UseGuards(ApiKeyGuard)
  async search(@Body() dto: SearchRequestDto): Promise<SearchResponse> {
    return this.service.search(dto);
  }

  @Post("reindex")
  @UseGuards(ApiKeyGuard)
  @RateLimit({ bucket: "reindex" })
  async reindex() {
    const result = await this.indexingService.rebuildSearchDocuments();
    return {
      success: true,
      data: {
        ...result,
        message: "Search index rebuilt successfully",
      },
    };
  }
}
