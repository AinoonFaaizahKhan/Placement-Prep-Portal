import { useStats } from "@/hooks/use-stats";
import { useUser } from "@/hooks/use-auth";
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
import { Trophy, Code, Target, BookOpen, Clock, Zap } from "lucide-react";

export default function Dashboard() {
  const { data: user } = useUser();
  const { data: stats, isLoading } = useStats();

  if (isLoading) {
    return <div className="h-full flex items-center justify-center text-muted-foreground">Loading dashboard...</div>;
  }

  const statCards = [
    { label: "Problems Solved", value: stats?.totalSubmissions || 0, icon: Code, color: "text-blue-500", bg: "bg-blue-500/10" },
    { label: "Global Rank", value: "#42", icon: Trophy, color: "text-yellow-500", bg: "bg-yellow-500/10" },
    { label: "Current Streak", value: "3 Days", icon: Zap, color: "text-orange-500", bg: "bg-orange-500/10" },
    { label: "Total Problems", value: stats?.totalProblems || 0, icon: BookOpen, color: "text-purple-500", bg: "bg-purple-500/10" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-display font-bold">Welcome back, {user?.name}</h1>
        <p className="text-muted-foreground mt-2">Here's your progress overview for today.</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, i) => (
          <Card key={i} className="p-6 border-white/5 bg-card/50 backdrop-blur-sm hover:border-white/10 transition-colors">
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
        {/* Activity Chart */}
        <Card className="lg:col-span-2 p-6 border-white/5 bg-card/50 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-lg">Activity Leaderboard</h3>
            <div className="flex items-center text-sm text-muted-foreground">
              <Trophy className="w-4 h-4 mr-2" /> Top performers
            </div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats?.leaderboard?.slice(0, 10)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} vertical={false} />
                <XAxis 
                  dataKey="username" 
                  stroke="#94a3b8" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                  dy={10}
                />
                <YAxis 
                  stroke="#94a3b8" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                  dx={-10}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }}
                  cursor={{ fill: '#334155', opacity: 0.2 }}
                />
                <Bar dataKey="solved" radius={[4, 4, 0, 0]}>
                  {stats?.leaderboard?.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index < 3 ? 'var(--primary)' : '#475569'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Recent Activity / Next Steps */}
        <Card className="p-6 border-white/5 bg-card/50 backdrop-blur-sm flex flex-col">
          <h3 className="font-semibold text-lg mb-4">Recommended</h3>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="p-4 rounded-xl bg-background/50 border border-border/50 hover:border-primary/50 transition-colors cursor-pointer group">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-green-500/10 text-green-500">Easy</span>
                  <Clock className="w-3 h-3 text-muted-foreground" />
                </div>
                <h4 className="font-medium group-hover:text-primary transition-colors">Two Sum</h4>
                <p className="text-xs text-muted-foreground mt-1">Arrays • Hash Table</p>
              </div>
            ))}
          </div>
          <div className="mt-auto pt-4 text-center">
            <button className="text-sm text-primary hover:underline">View all problems</button>
          </div>
        </Card>
      </div>
    </div>
  );
}
