import { Card, Skeleton } from "@devatlas/ui";

type ActivityEvent = {
  event: string;
  repo: string;
  time: string;
};

type RecentActivityProps = {
  items: ActivityEvent[];
  loading?: boolean;
};

export function RecentActivity({ items, loading }: RecentActivityProps) {
  return (
    <Card className="p-6">
      <h2 className="text-base font-semibold">Recent Activity</h2>
      {loading ? (
        <div className="mt-4 space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-1 pb-2">
              <Skeleton className="h-3.5 w-32" />
              <Skeleton className="h-3 w-20" />
            </div>
          ))}
        </div>
      ) : items.length > 0 ? (
        <ul className="mt-4 space-y-3">
          {items.map((item) => (
            <li
              key={item.event + item.repo}
              className="border-b pb-2 last:border-0 last:pb-0"
            >
              <p className="text-sm font-medium">{item.event}</p>
              <p className="text-xs text-muted-foreground">
                {item.repo} &middot; {item.time}
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-sm text-muted-foreground">No recent activity</p>
      )}
    </Card>
  );
}
