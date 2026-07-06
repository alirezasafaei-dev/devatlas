"use client";

import { Button, Card, Container } from "@devatlas/ui";
import Link from "next/link";
import { useState } from "react";

import { authApi } from "../../../features/auth/api/auth";

export default function VerifyEmailPendingPage(): React.JSX.Element {
  const [message, setMessage] = useState(
    "We sent a verification link to your inbox. Check your email to activate your account.",
  );
  const [loading, setLoading] = useState(false);

  const handleResend = async (): Promise<void> => {
    const accessToken = localStorage.getItem("devatlas_access_token");
    if (!accessToken) {
      setMessage("Sign in first, then you can resend the verification email.");
      return;
    }

    setLoading(true);
    try {
      await authApi.resendVerification(accessToken);
      setMessage("Verification email sent again. Check your inbox.");
    } catch (error: unknown) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Could not resend verification email.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="flex min-h-screen items-center justify-center py-20">
      <Card className="w-full max-w-md p-8 text-center">
        <h1 className="mb-2 text-2xl font-bold">Verify your email</h1>
        <p className="mb-6 text-sm text-muted-foreground">{message}</p>
        <div className="space-y-3">
          <Button
            type="button"
            className="w-full"
            disabled={loading}
            onClick={handleResend}
          >
            {loading ? "Sending..." : "Resend verification email"}
          </Button>
          <Button asChild variant="outline" className="w-full">
            <Link href="/demo/dashboard">Continue to demo dashboard</Link>
          </Button>
        </div>
      </Card>
    </Container>
  );
}
