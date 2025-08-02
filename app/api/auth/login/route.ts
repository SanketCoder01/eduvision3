import { type NextRequest, NextResponse } from "next/server"
import { createServerSupabaseClient } from "@/lib/supabase"
import bcrypt from "bcryptjs"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password, userType } = body

    console.log("Login request:", { email, userType })

    if (!email || !password || !userType) {
      return NextResponse.json(
        { success: false, message: "Email, password, and user type are required" },
        { status: 400 },
      )
    }

    const supabase = createServerSupabaseClient()

    if (userType === "faculty") {
      // Faculty login
      const { data: faculty, error: facultyError } = await supabase
        .from("faculty")
        .select("*")
        .eq("email", email)
        .single()

      if (facultyError || !faculty) {
        return NextResponse.json({ success: false, message: "Invalid email or password" }, { status: 401 })
      }

      // Verify password
      const passwordMatch = await bcrypt.compare(password, faculty.password)
      if (!passwordMatch) {
        return NextResponse.json({ success: false, message: "Invalid email or password" }, { status: 401 })
      }

      // Update last login
      await supabase.from("faculty").update({ updated_at: new Date().toISOString() }).eq("id", faculty.id)

      const { password: _, ...facultyData } = faculty

      return NextResponse.json({
        success: true,
        message: "Login successful",
        user: {
          ...facultyData,
          userType: "faculty",
        },
      })
    } else if (userType === "student") {
      // Student login
      const { data: student, error: studentError } = await supabase
        .from("students")
        .select("*")
        .eq("email", email)
        .single()

      if (studentError || !student) {
        return NextResponse.json({ success: false, message: "Invalid email or password" }, { status: 401 })
      }

      // Verify password
      const passwordMatch = await bcrypt.compare(password, student.password)
      if (!passwordMatch) {
        return NextResponse.json({ success: false, message: "Invalid email or password" }, { status: 401 })
      }

      const { password: _, ...studentData } = student

      return NextResponse.json({
        success: true,
        message: "Login successful",
        user: {
          ...studentData,
          userType: "student",
        },
      })
    }

    return NextResponse.json({ success: false, message: "Invalid user type" }, { status: 400 })
  } catch (error) {
    console.error("Login error:", error)
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 })
  }
}
