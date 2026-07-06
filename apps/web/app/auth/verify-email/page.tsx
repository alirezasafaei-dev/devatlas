"use client";

import { Button, Card, Container } from "@devatlas/ui";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

import { authApi } from "../../../features/auth/api/auth";

function VerifyEmailContent(): React.JSX.Element {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token");
  const [status, setStatus] = useState<"loading" | "success" | "error">(
    "loading",
  );
  const [message, setMessage] = useState("Verifying your email address...");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setMessage("Verification token is missing.");
      return;
    }

    authApi
      .verifyEmail(token)
      .then(() => {
        setStatus("success");
        setMessage(
          "Your email has been verified. You can continue to DevAtlas.",
        );
        router.prefetch("/demo/dashboard");
      })
      .catch((error: unknown) => {
        setStatus("error");
        setMessage(
          error instanceof Error
            ? error.message
            : "Verification failed. The link may be expired.",
        );
      });
  }, [token, router]);

  return (
    <Card className="w-full max-w-md p-8 text-center">
      <h1 className="mb-2 text-2xl font-bold">Email verification</h1>
      <p className="mb-6 text-sm text-muted-foreground">{message}</p>
      {status === "success" ? (
        <Button asChild className="w-full">
          <Link href="/demo/dashboard">Go to dashboard</Link>
        </Button>
      ) : null}
      {status === "error" ? (
        <div className="space-y-3">
          <Button asChild variant="outline" className="w-full">
            <Link href="/auth/verify-email-pending">Resend instructions</Link>
          </Button>
          <Button asChild className="w-full">
            <Link href="/login">Back to sign in</Link>
          </Button>
        </div>
      ) : null}
    </Card>
  );
}

export default function VerifyEmailPage(): React.JSX.Element {
  return (
    <Container className="flex min-h-screen items-center justify-center py-20">
      <Suspense
        fallback={
          <Card className="w-full max-w-md p-8 text-center">
            <p className="text-sm text-muted-foreground">Loading...</p>
          </Card>
        }
      >
        <VerifyEmailContent />
      </Suspense>
    </Container>
  );
}
