import type { Database } from "@/lib/types/database"
import { format } from "date-fns"

interface UserDetailCardProps {
  user: Database["public"]["Tables"]["users"]["Row"]
}

export default function UserDetailCard({ user }: UserDetailCardProps) {
  const roleColors: Record<string, string> = {
    user: "inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-secondary/10 text-secondary",
  }

  const statusColors: Record<string, string> = {
    active:
      "inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
    inactive:
      "inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
    suspended:
      "inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  }

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), "PPP")
    } catch {
      return "Invalid date"
    }
  }

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  return (
    <div className="bg-card text-card-foreground rounded-lg border border-border p-6">
      <div className="flex items-start gap-4 mb-6">
        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center shrink-0">
          <span className="text-2xl font-bold text-primary">{getInitials(user.full_name)}</span>
        </div>
        <div className="flex-1">
          <h2 className="text-2xl font-bold text-foreground mb-2">{user.full_name}</h2>
          <div className="flex flex-wrap gap-2">
            <span className={roleColors[user.role]}>
              {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
            </span>
            <span className={statusColors[user.status]}>
              {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <p className="text-sm text-muted-foreground">Email</p>
          <p className="font-medium">{user.email}</p>
        </div>
        <div>
          <p className="text-sm text-muted-foreground">Phone Number</p>
          <p className="font-medium">{user.phone_number}</p>
        </div>
        <div>
          <p className="text-sm text-muted-foreground">IC Number</p>
          <p className="font-medium">{user.ic_number}</p>
        </div>
        <div>
          <p className="text-sm text-muted-foreground">Account Created</p>
          <p className="font-medium">{formatDate(user.created_at)}</p>
        </div>
        <div className="md:col-span-2">
          <p className="text-sm text-muted-foreground">Address</p>
          <p className="font-medium">{user.address}</p>
        </div>
      </div>
    </div>
  )
}
