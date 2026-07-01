import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsIn, IsOptional } from "class-validator";

import { PaginationDto } from "./pagination-query.dto";
import type { SortingDto } from "./sorting.dto";

export class BaseQueryDto extends PaginationDto implements SortingDto {
  @ApiPropertyOptional({ default: "createdAt" })
  @IsOptional()
  @IsIn(["createdAt", "updatedAt", "title"])
  sortBy?: string;

  @ApiPropertyOptional({ default: "desc" })
  @IsOptional()
  @IsIn(["asc", "desc"])
  order?: "asc" | "desc";
}
