import { Module } from "@nestjs/common";

import { DatabaseModule } from "../database/database.module";

import { OrgController } from "./org.controller";
import { OrgService } from "./org.service";

@Module({
  imports: [DatabaseModule],
  controllers: [OrgController],
  providers: [OrgService],
  exports: [OrgService],
})
export class OrgModule {}
