import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Server-side client for server actions
export function createServerSupabaseClient() {
  return createClient(supabaseUrl, supabaseAnonKey)
}

// Database types
export interface Faculty {
  id: string
  name: string
  email: string
  department: string
  designation: string
  phone: string
  created_at: string
  updated_at: string
}

export interface Student {
  id: string
  name: string
  email: string
  prn: string
  department: string
  year: string
  phone: string
  created_at: string
  updated_at: string
}

export interface Assignment {
  id: string
  title: string
  description: string
  subject: string
  department: string
  faculty_id: string
  due_date: string
  max_marks: number
  file_type: string
  status: "draft" | "published" | "closed"
  allow_late_submission: boolean
  allow_resubmission: boolean
  enable_plagiarism_check: boolean
  type: "normal" | "ai"
  ai_prompt?: string
  difficulty?: string
  estimated_time?: number
  created_at: string
  updated_at: string
}

export interface AssignmentSubmission {
  id: string
  assignment_id: string
  student_id: string
  content?: string
  file_url?: string
  status: "submitted" | "graded"
  grade?: number
  feedback?: string
  submitted_at: string
  graded_at?: string
  graded_by?: string
}

// Faculty operations
export async function createFaculty(faculty: Omit<Faculty, "id" | "created_at" | "updated_at">) {
  const { data, error } = await supabase.from("faculty").insert([faculty]).select().single()

  if (error) throw error
  return data
}

export async function getFacultyByEmail(email: string) {
  const { data, error } = await supabase.from("faculty").select("*").eq("email", email).single()

  if (error && error.code !== "PGRST116") throw error
  return data
}

export async function getFacultyByDepartment(department: string) {
  const { data, error } = await supabase.from("faculty").select("*").eq("department", department)

  if (error) throw error
  return data
}

// Student operations
export async function createStudent(student: Omit<Student, "id" | "created_at" | "updated_at">) {
  const { data, error } = await supabase.from("students").insert([student]).select().single()

  if (error) throw error
  return data
}

export async function getStudentByEmail(email: string) {
  const { data, error } = await supabase.from("students").select("*").eq("email", email).single()

  if (error && error.code !== "PGRST116") throw error
  return data
}

export async function getStudentsByDepartment(department: string) {
  const { data, error } = await supabase.from("students").select("*").eq("department", department)

  if (error) throw error
  return data
}

// Assignment operations
export async function createAssignment(assignment: Omit<Assignment, "id" | "created_at" | "updated_at">) {
  const { data, error } = await supabase.from("assignments").insert([assignment]).select().single()

  if (error) throw error
  return data
}

export async function getAssignmentsByDepartment(department: string) {
  const { data, error } = await supabase
    .from("assignments")
    .select("*")
    .eq("department", department)
    .eq("status", "published")
    .order("created_at", { ascending: false })

  if (error) throw error
  return data
}

export async function getAssignmentsByFaculty(facultyId: string) {
  const { data, error } = await supabase
    .from("assignments")
    .select("*")
    .eq("faculty_id", facultyId)
    .order("created_at", { ascending: false })

  if (error) throw error
  return data
}

// Assignment submission operations
export async function createSubmission(submission: Omit<AssignmentSubmission, "id" | "submitted_at">) {
  const { data, error } = await supabase
    .from("assignment_submissions")
    .insert([{ ...submission, submitted_at: new Date().toISOString() }])
    .select()
    .single()

  if (error) throw error
  return data
}

export async function getSubmissionsByAssignment(assignmentId: string) {
  const { data, error } = await supabase
    .from("assignment_submissions")
    .select(`
      *,
      student:students(name, email, prn)
    `)
    .eq("assignment_id", assignmentId)
    .order("submitted_at", { ascending: false })

  if (error) throw error
  return data
}

export async function getSubmissionsByStudent(studentId: string) {
  const { data, error } = await supabase
    .from("assignment_submissions")
    .select(`
      *,
      assignment:assignments(title, subject, due_date, max_marks)
    `)
    .eq("student_id", studentId)
    .order("submitted_at", { ascending: false })

  if (error) throw error
  return data
}

export async function updateSubmissionGrade(submissionId: string, grade: number, feedback: string, gradedBy: string) {
  const { data, error } = await supabase
    .from("assignment_submissions")
    .update({
      status: "graded",
      grade,
      feedback,
      graded_by: gradedBy,
      graded_at: new Date().toISOString(),
    })
    .eq("id", submissionId)
    .select()
    .single()

  if (error) throw error
  return data
}
