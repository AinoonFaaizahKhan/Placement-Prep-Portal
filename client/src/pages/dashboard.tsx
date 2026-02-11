import { useStats } from "@/hooks/use-stats";
import { useUser } from "@/hooks/use-auth";
import { useSubmissions } from "@/hooks/use-submissions";
import { Card } from "@/components/ui/card";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { Trophy, Code, Target, BookOpen, Clock, Zap, Users, Activity } from "lucide-react";
import { Link } from "wouter";

function AdminDashboard({ user, stats }: { user: any, stats: any }) {
  const adminCards = [
    { label: "Total Students", value: stats?.totalStudents || 0, icon: Users, color: "text-blue-500", bg: "bg-blue-500/10" },
    { label: "Total Problems", value: stats?.totalProblems || 0, icon: BookOpen, color: "text-purple-500", bg: "bg-purple-500/10" },
    { label: "Total Submissions", value: stats?.totalSubmissions || 0, icon: Activity, color: "text-green-500", bg: "bg-green-500/10" },
    { label: "Active Today", value: "12", icon: Zap, color: "text-orange-500", bg: "bg-orange-500/10" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-display font-bold">Admin Portal</h1>
        <p className="text-muted-foreground mt-2">Platform overview and student participation metrics.</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {adminCards.map((stat, i) => (
          <Card key={i} className="p-6 border-white/5 bg-card/50 backdrop-blur-sm">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                <h3 className="text-2xl font-bold mt-2 font-mono">{stat.value}</h3>
              </div>
              <div className={`p-3 rounded-xl ${stat.bg}`}>
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
            </div>
          </Card>
        ))}
      </div>
      <Card className="lg:col-span-2 p-6 border-white/5 bg-card/50 backdrop-blur-sm">
          <h3 className="font-semibold text-lg mb-6">Top Performers</h3>
          <div className="space-y-4">
            {stats?.leaderboard?.slice(0, 5).map((entry: any, i: number) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/5">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-muted-foreground">#{i + 1}</span>
                  <span className="font-medium">{entry.username}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-muted-foreground">{entry.solved} solved</span>
                  <Trophy className={`w-4 h-4 ${i === 0 ? "text-yellow-500" : "text-slate-400"}`} />
                </div>
              </div>
            ))}
          </div>
        </Card>

    </div>
  );
}

function StudentDashboard({ user, stats }: { user: any, stats: any }) {
  const { data: userSubmissions } = useSubmissions(user?.id);
  
  const solvedCount = stats?.leaderboard?.find((l: any) => l.username === user?.username)?.solved || 0;
  
  const studentCards = [
    { label: "Problems Solved", value: solvedCount, icon: Code, color: "text-blue-500", bg: "bg-blue-500/10" },
    { label: "Accuracy", value: "85%", icon: Target, color: "text-green-500", bg: "bg-green-500/10" },
    { label: "Current Streak", value: "3 Days", icon: Zap, color: "text-orange-500", bg: "bg-orange-500/10" },
    { label: "Global Rank", value: "#12", icon: Trophy, color: "text-yellow-500", bg: "bg-yellow-500/10" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-display font-bold">Welcome back, {user?.name}</h1>
        <p className="text-muted-foreground mt-2">Track your placement preparation progress.</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {studentCards.map((stat, i) => (
          <Card key={i} className="p-6 border-white/5 bg-card/50 backdrop-blur-sm">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                <h3 className="text-2xl font-bold mt-2 font-mono">{stat.value}</h3>
              </div>
              <div className={`p-3 rounded-xl ${stat.bg}`}>
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
            </div>
          </Card> 
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 p-6 border-white/5 bg-card/50 backdrop-blur-sm">
          <h3 className="font-semibold text-lg mb-6">Top Performers</h3>
          <div className="space-y-4">
            {stats?.leaderboard?.slice(0, 5).map((entry: any, i: number) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/5">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-muted-foreground">#{i + 1}</span>
                  <span className="font-medium">{entry.username}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-muted-foreground">{entry.solved} solved</span>
                  <Trophy className={`w-4 h-4 ${i === 0 ? "text-yellow-500" : "text-slate-400"}`} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6 border-white/5 bg-card/50 backdrop-blur-sm">
          <h3 className="font-semibold text-lg mb-4">Recent Activity</h3>
          <div className="space-y-4">
            {userSubmissions?.slice(0, 5).map((sub: any) => (
              <div key={sub.id} className="text-sm">
                <div className="flex justify-between">
                  <span className="font-medium">{sub.problemTitle}</span>
                  <span className={sub.status === "Accepted" ? "text-green-500" : "text-red-500 text-xs"}>{sub.status}</span>
                </div>
                <p className="text-xs text-muted-foreground">{new Date(sub.createdAt).toLocaleDateString()}</p>
              </div>
            ))}
            {(!userSubmissions || userSubmissions.length === 0) && (
              <p className="text-sm text-muted-foreground text-center py-8">No recent activity</p>
            )}
          </div>
          <Link href="/problems" className="mt-6 block text-center text-sm text-primary hover:underline">
            Practice more
          </Link>
        </Card>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { data: user } = useUser();
  const { data: stats, isLoading } = useStats();

  if (isLoading) {
    return <div className="h-full flex items-center justify-center text-muted-foreground">Loading dashboard...</div>;
  }

  if (user?.role === 'admin') {
    return <AdminDashboard user={user} stats={stats} />;
  }

  return <StudentDashboard user={user} stats={stats} />;
}