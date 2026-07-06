import { Module } from "@nestjs/common";

import { DatabaseModule } from "../database/database.module";

import { BillingController } from "./billing.controller";
import { BillingService } from "./billing.service";
import { PaymentGateway } from "./payment-gateway";

@Module({
  imports: [DatabaseModule],
  controllers: [BillingController],
  providers: [BillingService, PaymentGateway],
  exports: [BillingService],
})
export class BillingModule {}
