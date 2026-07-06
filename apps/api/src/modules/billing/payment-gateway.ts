import { Injectable } from "@nestjs/common";
import type { ConfigService } from "@nestjs/config";

export type PaymentProvider = "MOCK" | "ZARINPAL" | "IDPAY" | "PAYPING";

export interface CheckoutResult {
  redirectUrl: string;
  providerRef: string;
  callbackRef: string;
}

export interface VerifyResult {
  paid: boolean;
  providerRef?: string;
}

@Injectable()
export class PaymentGateway {
  constructor(private readonly configService: ConfigService) {}

  getDefaultProvider(): PaymentProvider {
    const value = (
      this.configService.get<string>("app.paymentProvider") ?? "MOCK"
    ).toUpperCase() as PaymentProvider;
    return ["ZARINPAL", "IDPAY", "PAYPING"].includes(value) ? value : "MOCK";
  }

  async createCheckout(input: {
    provider: PaymentProvider;
    orderId: string;
    callbackRef: string;
    amountToman: number;
  }): Promise<CheckoutResult> {
    const baseUrl = this.configService.get<string>("app.baseUrl") ?? "";
    const callbackUrl = `${baseUrl}/api/v1/billing/callback?provider=${input.provider}&callbackRef=${encodeURIComponent(input.callbackRef)}`;

    if (input.provider === "MOCK") {
      return {
        redirectUrl: `${baseUrl}/api/v1/billing/callback?provider=MOCK&callbackRef=${encodeURIComponent(input.callbackRef)}&Status=OK&Authority=MOCK-${input.orderId}`,
        providerRef: `MOCK-${input.orderId}`,
        callbackRef: input.callbackRef,
      };
    }

    if (input.provider === "ZARINPAL") {
      return this.zarinpalCheckout(input, callbackUrl);
    }

    if (input.provider === "PAYPING") {
      return this.paypingCheckout(input, callbackUrl);
    }

    if (input.provider === "IDPAY") {
      return this.idpayCheckout(input, callbackUrl);
    }

    throw new Error("PAYMENT_PROVIDER_NOT_IMPLEMENTED");
  }

  async verifyCheckout(input: {
    provider: PaymentProvider;
    providerRef: string;
    amountToman: number;
    callbackStatus?: string | null;
  }): Promise<VerifyResult> {
    if (input.provider === "MOCK") {
      return {
        paid: (input.callbackStatus ?? "").toUpperCase() === "OK",
        providerRef: input.providerRef,
      };
    }

    if (input.provider === "ZARINPAL") {
      return this.zarinpalVerify(input);
    }

    if (input.provider === "PAYPING") {
      return this.paypingVerify(input);
    }

    if (input.provider === "IDPAY") {
      return this.idpayVerify(input);
    }

    throw new Error("PAYMENT_PROVIDER_NOT_IMPLEMENTED");
  }

  private async zarinpalCheckout(
    input: { orderId: string; amountToman: number },
    callbackUrl: string,
  ): Promise<CheckoutResult> {
    const merchantId = this.configService.get<string>("app.zarinpalMerchantId");
    if (!merchantId) throw new Error("PAYMENT_PROVIDER_NOT_CONFIGURED");

    const res = await fetch(
      "https://api.zarinpal.com/pg/v4/payment/request.json",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          merchant_id: merchantId,
          amount: input.amountToman * 10,
          callback_url: callbackUrl,
          description: `Order ${input.orderId}`,
        }),
      },
    );

    if (!res.ok) throw new Error(`PAYMENT_PROVIDER_HTTP_${res.status}`);
    const body = (await res.json()) as {
      data?: { code?: number; authority?: string };
    };

    if (body.data?.code !== 100 || !body.data?.authority) {
      throw new Error("PAYMENT_PROVIDER_REQUEST_FAILED");
    }

    return {
      redirectUrl: `https://www.zarinpal.com/pg/StartPay/${body.data.authority}`,
      providerRef: body.data.authority,
      callbackRef: input.orderId,
    };
  }

  private async zarinpalVerify(input: {
    providerRef: string;
    amountToman: number;
  }): Promise<VerifyResult> {
    const merchantId = this.configService.get<string>("app.zarinpalMerchantId");
    if (!merchantId) throw new Error("PAYMENT_PROVIDER_NOT_CONFIGURED");

    const res = await fetch(
      "https://api.zarinpal.com/pg/v4/payment/verify.json",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          merchant_id: merchantId,
          amount: input.amountToman * 10,
          authority: input.providerRef,
        }),
      },
    );

    if (!res.ok) throw new Error(`PAYMENT_PROVIDER_HTTP_${res.status}`);
    const body = (await res.json()) as {
      data?: { code?: number; ref_id?: number };
    };

    return {
      paid: body.data?.code === 100 || body.data?.code === 101,
      providerRef: body.data?.ref_id
        ? String(body.data.ref_id)
        : input.providerRef,
    };
  }

  private async paypingCheckout(
    input: { orderId: string; amountToman: number },
    callbackUrl: string,
  ): Promise<CheckoutResult> {
    const apiKey = this.configService.get<string>("app.paypingApiKey");
    if (!apiKey) throw new Error("PAYMENT_PROVIDER_NOT_CONFIGURED");

    const res = await fetch("https://api.payping.ir/v1/pay", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        amount: input.amountToman,
        payerIdentity: input.orderId,
        returnUrl: callbackUrl,
        clientRefId: input.orderId,
      }),
    });

    if (!res.ok) throw new Error(`PAYMENT_PROVIDER_HTTP_${res.status}`);
    const body = (await res.json()) as { code?: number; boardId?: string };

    if (body.code !== 200 || !body.boardId) {
      throw new Error("PAYMENT_PROVIDER_REQUEST_FAILED");
    }

    return {
      redirectUrl: `https://pay.ping.ir/v1/${body.boardId}`,
      providerRef: body.boardId,
      callbackRef: input.orderId,
    };
  }

  private async paypingVerify(input: {
    providerRef: string;
    amountToman: number;
  }): Promise<VerifyResult> {
    const apiKey = this.configService.get<string>("app.paypingApiKey");
    if (!apiKey) throw new Error("PAYMENT_PROVIDER_NOT_CONFIGURED");

    const res = await fetch("https://api.payping.ir/v1/pay/verify", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        refId: input.providerRef,
        amount: input.amountToman,
      }),
    });

    if (!res.ok) throw new Error(`PAYMENT_PROVIDER_HTTP_${res.status}`);
    const body = (await res.json()) as {
      cardNumberPan?: string;
      cardHashPan?: string;
    };

    return {
      paid: !!(body.cardNumberPan || body.cardHashPan),
      providerRef: input.providerRef,
    };
  }

  private async idpayCheckout(
    input: { orderId: string; amountToman: number },
    callbackUrl: string,
  ): Promise<CheckoutResult> {
    const apiKey = this.configService.get<string>("app.idpayApiKey");
    if (!apiKey) throw new Error("PAYMENT_PROVIDER_NOT_CONFIGURED");

    const sandbox =
      this.configService.get<string>("app.idpaySandbox") === "true";

    const res = await fetch("https://api.idpay.ir/v1.1/payment", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-KEY": apiKey,
        "X-SANDBOX": sandbox ? "1" : "0",
      },
      body: JSON.stringify({
        order_id: input.orderId,
        amount: input.amountToman * 10,
        callback: callbackUrl,
        name: input.orderId,
      }),
    });

    if (!res.ok) throw new Error(`PAYMENT_PROVIDER_HTTP_${res.status}`);
    const body = (await res.json()) as { id?: string; link?: string };

    if (!body.id || !body.link) {
      throw new Error("PAYMENT_PROVIDER_REQUEST_FAILED");
    }

    return {
      redirectUrl: body.link,
      providerRef: body.id,
      callbackRef: input.orderId,
    };
  }

  private async idpayVerify(input: {
    providerRef: string;
    amountToman: number;
  }): Promise<VerifyResult> {
    const apiKey = this.configService.get<string>("app.idpayApiKey");
    if (!apiKey) throw new Error("PAYMENT_PROVIDER_NOT_CONFIGURED");

    const sandbox =
      this.configService.get<string>("app.idpaySandbox") === "true";

    const res = await fetch("https://api.idpay.ir/v1.1/payment/verify", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-KEY": apiKey,
        "X-SANDBOX": sandbox ? "1" : "0",
      },
      body: JSON.stringify({
        id: input.providerRef,
        order_id: input.providerRef,
      }),
    });

    if (!res.ok) throw new Error(`PAYMENT_PROVIDER_HTTP_${res.status}`);
    const body = (await res.json()) as {
      status?: number;
      payment?: { track_id?: string };
    };

    return {
      paid: body.status === 100,
      providerRef: body.payment?.track_id || input.providerRef,
    };
  }
}
