import {
  AiClient,
  CategoriesClient,
  DashboardClient,
  EngineClient,
  GuidesClient,
  HttpClient,
  SearchClient,
  TagsClient,
  ToolsClient,
} from "@devatlas/api-client";

import { webEnv } from "./env";
import { CONTENT_REVALIDATE_SECONDS } from "./revalidate";

export const webHttpClient = new HttpClient({
  baseUrl: webEnv.apiBaseUrl,
  defaultHeaders: {
    "Content-Type": "application/json",
  },
  defaultNext: {
    revalidate: CONTENT_REVALIDATE_SECONDS,
  },
});

export const aiClient = new AiClient(webHttpClient);
export const categoriesClient = new CategoriesClient(webHttpClient);
export const dashboardClient = new DashboardClient(webHttpClient);
export const engineClient = new EngineClient(webHttpClient);
export const guidesClient = new GuidesClient(webHttpClient);
export const searchClient = new SearchClient(webHttpClient);
export const tagsClient = new TagsClient(webHttpClient);
export const toolsClient = new ToolsClient(webHttpClient);
