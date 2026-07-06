import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { createHash } from "node:crypto";

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);

  constructor(private readonly configService: ConfigService) {}

  static hashToken(token: string): string {
    return createHash("sha256").update(token).digest("hex");
  }

  async sendVerificationEmail(
    email: string,
    verificationUrl: string,
  ): Promise<void> {
    const resendApiKey = this.configService.get<string>("app.resendApiKey");
    const fromEmail = this.configService.get<string>(
      "app.emailFrom",
      "noreply@devatlas.ir",
    );

    if (resendApiKey) {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [email],
          subject: "Verify your DevAtlas email",
          html: `<p>Welcome to DevAtlas.</p><p><a href="${verificationUrl}">Verify your email address</a></p><p>This link expires in 24 hours.</p>`,
        }),
      });

      if (!response.ok) {
        const body = await response.text().catch(() => "");
        this.logger.error(
          `Resend API failed (${response.status}): ${body || "unknown error"}`,
        );
        throw new Error("Failed to send verification email");
      }

      return;
    }

    this.logger.log(
      `Verification email queued for ${email}. Link: ${verificationUrl}`,
    );
  }
}
