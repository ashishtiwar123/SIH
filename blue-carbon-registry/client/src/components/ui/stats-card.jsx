import { Card, CardContent } from "@/components/ui/card";

export function StatsCard({ icon, value, label, testId }) {
  return (
    <Card
      className="stats-card bg-card border border-border rounded-xl shadow-sm"
      data-testid={testId}
    >
      <CardContent className="p-6 text-center">
        <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
          {icon}
        </div>
        <div
          className="text-3xl font-bold text-foreground mb-2"
          data-testid={`${testId}-value`}
        >
          {value}
        </div>
        <div className="text-muted-foreground" data-testid={`${testId}-label`}>
          {label}
        </div>
      </CardContent>
    </Card>
  );
}
