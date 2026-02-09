import { useStats } from "@/hooks/use-stats";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card } from "@/components/ui/card";
import { Trophy, Medal } from "lucide-react";

export default function Leaderboard() {
  const { data: stats, isLoading } = useStats();

  const getRankIcon = (index: number) => {
    switch(index) {
      case 0: return <Trophy className="w-5 h-5 text-yellow-500 fill-yellow-500/20" />;
      case 1: return <Medal className="w-5 h-5 text-gray-400 fill-gray-400/20" />;
      case 2: return <Medal className="w-5 h-5 text-amber-700 fill-amber-700/20" />;
      default: return <span className="font-mono text-muted-foreground w-5 text-center">{index + 1}</span>;
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div className="text-center space-y-2 mb-10">
        <h1 className="text-4xl font-display font-bold">Leaderboard</h1>
        <p className="text-muted-foreground text-lg">Top performing students across all challenges</p>
      </div>

      <Card className="bg-card/50 border-white/5 shadow-2xl overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-muted-foreground">Loading ranks...</div>
        ) : (
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow className="hover:bg-transparent border-white/5">
                <TableHead className="w-24 text-center">Rank</TableHead>
                <TableHead>Student</TableHead>
                <TableHead className="text-right">Problems Solved</TableHead>
                <TableHead className="text-right">Total Score</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {stats?.leaderboard?.map((entry, index) => (
                <TableRow key={entry.username} className="border-white/5 hover:bg-white/5">
                  <TableCell className="text-center font-medium">
                    <div className="flex justify-center">{getRankIcon(index)}</div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary/80 to-accent/80 flex items-center justify-center text-xs font-bold text-white shadow-lg shadow-primary/20">
                        {entry.username.substring(0, 2).toUpperCase()}
                      </div>
                      <span className="font-semibold">{entry.username}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right font-mono text-muted-foreground">
                    {entry.solved}
                  </TableCell>
                  <TableCell className="text-right font-mono font-bold text-primary">
                    {entry.score}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>
    </div>
  );
}
