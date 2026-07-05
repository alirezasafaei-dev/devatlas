import { Card, Skeleton } from "@devatlas/ui";

type RadarItem = {
  name: string;
  status: string;
  category?: string;
};

type TechRadarProps = {
  items: RadarItem[];
  loading?: boolean;
};

const fallbackRadar = [
  { name: "React", status: "Adopt", color: "text-green-600" },
  { name: "Zustand", status: "Adopt", color: "text-green-600" },
  { name: "Astro", status: "Trial", color: "text-yellow-600" },
  { name: "Svelte", status: "Assess", color: "text-blue-600" },
];

function statusColor(status: string) {
  switch (status) {
    case "Adopt":
      return "text-green-600";
    case "Trial":
      return "text-yellow-600";
    default:
      return "text-blue-600";
  }
}

export function TechRadar({ items, loading }: TechRadarProps) {
  const radarItems = items.length > 0 ? items : fallbackRadar;

  return (
    <Card className="p-6">
      <h2 className="text-base font-semibold">Tech Radar</h2>
      {loading ? (
        <div className="mt-4 grid gap-3 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-lg border bg-card p-4">
              <Skeleton className="h-4 w-16 mx-auto" />
              <Skeleton className="mt-2 h-3 w-10 mx-auto" />
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-4 grid gap-3 sm:grid-cols-4">
          {radarItems.map((tech) => (
            <div
              key={tech.name}
              className="rounded-lg border bg-card p-4 text-center"
            >
              <p className="font-semibold">{tech.name}</p>
              <p className={`text-xs font-medium ${statusColor(tech.status)}`}>
                {tech.status}
              </p>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
