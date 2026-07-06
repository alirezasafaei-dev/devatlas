import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";

import { ObservabilityModule } from "./common/interceptors/observability.module";
import configuration from "./config/configuration";
import { envSchema } from "./config/env.validation";
import { AiModule } from "./modules/ai/ai.module";
import { AuthModule } from "./modules/auth/auth.module";
import { BillingModule } from "./modules/billing/billing.module";
import { CategoriesModule } from "./modules/categories/categories.module";
import { ContentRelationsModule } from "./modules/content-relations/content-relations.module";
import { DashboardModule } from "./modules/dashboard/dashboard.module";
import { DatabaseModule } from "./modules/database/database.module";
import { EngineModule } from "./modules/engine/engine.module";
import { GuidesModule } from "./modules/guides/guides.module";
import { HealthModule } from "./modules/health/health.module";
import { OrgModule } from "./modules/orgs/org.module";
import { SearchModule } from "./modules/search/search.module";
import { TagsModule } from "./modules/tags/tags.module";
import { ToolsModule } from "./modules/tools/tools.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      cache: true,
      expandVariables: true,
      validate: (env) => envSchema.parse(env),
    }),
    ObservabilityModule,
    DatabaseModule,
    AiModule,
    AuthModule,
    BillingModule,
    ContentRelationsModule,
    DashboardModule,
    EngineModule,
    GuidesModule,
    ToolsModule,
    CategoriesModule,
    TagsModule,
    SearchModule,
    HealthModule,
    OrgModule,
  ],
})
export class AppModule {}
