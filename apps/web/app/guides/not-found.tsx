import Link from "next/link";

export default function GuideNotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <p className="text-6xl font-bold text-muted-foreground">404</p>
      <h1 className="mt-4 text-2xl font-bold">Guide Not Found</h1>
      <p className="mt-2 max-w-md text-muted-foreground">
        The guide you are looking for does not exist or has been removed.
      </p>
      <div className="mt-6 flex gap-3">
        <Link
          href="/guides"
          className="inline-flex items-center rounded-lg bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-opacity hover:opacity-90"
        >
          View All Guides
        </Link>
        <Link
          href="/"
          className="inline-flex items-center rounded-lg border border-border px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
        >
          Go Home
        </Link>
      </div>
    </div>
  );
}
