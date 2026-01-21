import type React from "react"
interface StatCardProps {
  label: string
  value: string | number
  icon: React.ReactNode
  trend?: { value: number; isPositive: boolean }
  color?: "primary" | "secondary" | "accent" | "destructive"
}

export default function StatCard({ label, value, icon, trend, color = "primary" }: StatCardProps) {
  const bgColorClasses = {
    primary: "bg-primary/10 text-primary",
    secondary: "bg-secondary/10 text-secondary",
    accent: "bg-accent/10 text-accent",
    destructive: "bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-200",
  }

  return (
    <div className="bg-card text-card-foreground rounded-lg border border-border p-6 hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-muted-foreground text-sm mb-1">{label}</p>
          <p className="text-3xl font-bold text-foreground">{value}</p>
          {trend && (
            <p
              className={`text-sm mt-2 ${
                trend.isPositive ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"
              }`}
            >
              {trend.isPositive ? "↑" : "↓"} {Math.abs(trend.value)}% from last month
            </p>
          )}
        </div>
        <div className={`p-3 rounded-lg ${bgColorClasses[color]}`}>{icon}</div>
      </div>
    </div>
  )
}
