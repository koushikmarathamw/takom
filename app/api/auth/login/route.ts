import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password } = body

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password required" }, { status: 400 })
    }

    const supabase = await createClient()

    // Authenticate with Supabase
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (authError || !authData.user) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
    }

    // Check if user is an admin
    const { data: adminUser, error: adminError } = await supabase
      .from("admin_users")
      .select("*")
      .eq("id", authData.user.id)
      .single<{ id: string; email: string; name: string; role: string; status: string }>()

    // Debug logging
    console.log("Auth User ID:", authData.user.id)
    console.log("Admin User Query Error:", adminError)
    console.log("Admin User Data:", adminUser)

    if (adminError || !adminUser) {
      // User is not an admin, sign them out
      await supabase.auth.signOut()
      return NextResponse.json({ 
        error: "Unauthorized - Admin access required",
        debug: {
          authUserId: authData.user.id,
          adminError: adminError?.message,
          adminUser: adminUser
        }
      }, { status: 403 })
    }

    if (adminUser.status !== "active") {
      await supabase.auth.signOut()
      return NextResponse.json({ error: "Account is inactive" }, { status: 403 })
    }

    // Update last login
    const adminClient = supabase as any
    await adminClient
      .from("admin_users")
      .update({ last_login: new Date().toISOString() })
      .eq("id", adminUser.id)

    return NextResponse.json(
      {
        success: true,
        data: {
          token: authData.session?.access_token,
          refreshToken: authData.session?.refresh_token,
          user: {
            id: adminUser.id,
            name: adminUser.name,
            email: adminUser.email,
            role: adminUser.role,
          },
        },
      },
      { status: 200 }
    )
  } catch (error) {
    console.error("Login error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
