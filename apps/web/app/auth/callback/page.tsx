"use client";

import { Container, Spinner } from "@devatlas/ui";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";

export default function AuthCallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const accessToken = searchParams.get("accessToken");
    const refreshToken = searchParams.get("refreshToken");

    if (accessToken && refreshToken) {
      localStorage.setItem("devatlas_access_token", accessToken);
      localStorage.setItem("devatlas_refresh_token", refreshToken);
      router.push("/dashboard");
    } else {
      router.push("/login?error=oauth_failed");
    }
  }, [router, searchParams]);

  return (
    <Container className="flex min-h-screen items-center justify-center">
      <div className="text-center">
        <Spinner className="mx-auto mb-4" />
        <p className="text-sm text-muted-foreground">
          Completing authentication...
        </p>
      </div>
    </Container>
  );
}
