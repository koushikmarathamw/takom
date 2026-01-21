import LoginForm from "@/components/auth/login-form"

export const metadata = {
  title: "Login - Homestay Admin",
  description: "Admin login page",
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-linear-to-br from-primary/10 via-background to-secondary/10 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-card text-card-foreground rounded-lg p-8 shadow-lg border border-border">
          <div className="mb-8 text-center">
            <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-primary-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
                />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-foreground">Welcome</h1>
            <p className="text-muted-foreground text-sm mt-2">Homestay motac Admin Dashboard</p>
          </div>

          <LoginForm />

          {/* <div className="mt-6 pt-6 border-t border-border">
            <p className="text-xs text-muted-foreground text-center">Demo credentials: admin@motac.com / password123</p>
          </div> */}
        </div>
      </div>
    </div>
  )
}
