export interface DashboardStats {
  projectsTracked: number;
  teamMembers: number;
  activeRepos: number;
  issuesFound: number;
}

export interface WeeklyActivity {
  day: string;
  value: number;
}

export interface ActivityEvent {
  event: string;
  repo: string;
  time: string;
}

export interface TechRadarItem {
  name: string;
  status: "Adopt" | "Trial" | "Assess";
  category?: string;
}

export interface DashboardData {
  stats: DashboardStats;
  weeklyActivity: WeeklyActivity[];
  recentActivity: ActivityEvent[];
  techRadar: TechRadarItem[];
  score: number | null;
}
