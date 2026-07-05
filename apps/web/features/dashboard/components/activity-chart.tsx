"use client";

import { Card, ChartContainer, Skeleton } from "@devatlas/ui";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

type ActivityItem = {
  day: string;
  value: number;
};

type ActivityChartProps = {
  data: ActivityItem[];
  loading?: boolean;
};

const chartConfig = {
  value: {
    label: "Activity",
    color: "hsl(var(--primary))",
  },
};

const fallbackData = [
  { day: "Mon", value: 40 },
  { day: "Tue", value: 65 },
  { day: "Wed", value: 35 },
  { day: "Thu", value: 80 },
  { day: "Fri", value: 55 },
  { day: "Sat", value: 90 },
  { day: "Sun", value: 70 },
];

export function ActivityChart({ data, loading }: ActivityChartProps) {
  const chartData = data.length > 0 ? data : fallbackData;

  return (
    <Card className="lg:col-span-2 p-6">
      <h2 className="text-base font-semibold">Weekly Activity</h2>
      {loading ? (
        <Skeleton className="mt-4 h-40 w-full" />
      ) : (
        <ChartContainer config={chartConfig} className="mt-4 aspect-auto h-44">
          <BarChart
            data={chartData}
            margin={{ top: 4, right: 8, bottom: 4, left: -16 }}
          >
            <CartesianGrid
              vertical={false}
              strokeDasharray="3 3"
              className="stroke-border/50"
            />
            <XAxis dataKey="day" axisLine={false} tickLine={false} />
            <YAxis hide />
            <Bar
              dataKey="value"
              fill="var(--color-value)"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ChartContainer>
      )}
    </Card>
  );
}
