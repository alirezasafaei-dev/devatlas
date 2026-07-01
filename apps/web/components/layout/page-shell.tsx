import type { ReactNode } from "react";

type PageShellProps = {
  children: ReactNode;
};

export function PageShell({ children }: PageShellProps): React.JSX.Element {
  return <main id="main-content" className="min-h-screen bg-background text-foreground">{children}</main>;
}
