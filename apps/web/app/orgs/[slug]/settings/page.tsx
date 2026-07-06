"use client";

import { Button, Card, Container, Input, Label } from "@devatlas/ui";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { orgApi } from "../../../../features/orgs/api/org";

export default function OrgSettingsPage() {
  const { slug } = useParams();
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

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
      .then((org) => {
        setName(org.name);
        setDescription(org.description ?? "");
      })
      .catch(() => router.push("/dashboard"));
  }, [slug, token, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      await orgApi.update(token, slug as string, {
        name,
        description: description || undefined,
      });
      setSuccess("Settings saved");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="py-20">
      <Card className="mx-auto max-w-md p-8">
        <h1 className="mb-6 text-2xl font-bold">Organization Settings</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="name">Organization name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div>
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
          {success && <p className="text-sm text-green-500">{success}</p>}
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Saving..." : "Save Settings"}
          </Button>
        </form>
      </Card>
    </Container>
  );
}
