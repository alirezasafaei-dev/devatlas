"use client";

import { Button, Card, Container } from "@devatlas/ui";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { orgApi } from "../../../features/orgs/api/org";

interface Org {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  logoUrl: string | null;
  role?: string;
  createdAt: string;
}

export default function OrgPage() {
  const { slug } = useParams();
  const router = useRouter();
  const [org, setOrg] = useState<Org | null>(null);
  const [loading, setLoading] = useState(true);

  const token =
    typeof window !== "undefined"
      ? localStorage.getItem("devatlas_access_token")
      : null;

  useEffect(() => {
    if (!token) {
      router.push("/login");
      return;
    }
    orgApi
      .get(token, slug as string)
      .then(setOrg)
      .catch(() => router.push("/dashboard"))
      .finally(() => setLoading(false));
  }, [slug, token, router]);

  if (loading)
    return (
      <Container className="py-20">
        <p>Loading...</p>
      </Container>
    );
  if (!org) return null;

  return (
    <Container className="py-20">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">{org.name}</h1>
        <p className="mt-1 text-muted-foreground">{org.description}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Link href={`/orgs/${org.slug}/members`}>
          <Card className="p-6 hover:bg-accent/50 cursor-pointer">
            <h2 className="text-lg font-semibold">Members</h2>
            <p className="text-sm text-muted-foreground">Manage team members</p>
          </Card>
        </Link>
        <Link href={`/orgs/${org.slug}/invites`}>
          <Card className="p-6 hover:bg-accent/50 cursor-pointer">
            <h2 className="text-lg font-semibold">Invitations</h2>
            <p className="text-sm text-muted-foreground">Pending invites</p>
          </Card>
        </Link>
        <Link href={`/orgs/${org.slug}/settings`}>
          <Card className="p-6 hover:bg-accent/50 cursor-pointer">
            <h2 className="text-lg font-semibold">Settings</h2>
            <p className="text-sm text-muted-foreground">
              Organization settings
            </p>
          </Card>
        </Link>
      </div>
    </Container>
  );
}
