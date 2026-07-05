import type { DashboardData } from "@devatlas/types";
import { Controller, Get, Inject } from "@nestjs/common";

import { DashboardService } from "./dashboard.service";

@Controller("dashboard")
export class DashboardController {
  constructor(
    @Inject(DashboardService)
    private readonly dashboardService: DashboardService,
  ) {}

  @Get()
  getDashboard(): { data: DashboardData } {
    return { data: this.dashboardService.getDashboardData() };
  }
}
