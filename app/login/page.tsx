"use client"

import type React from "react"
import { useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { motion } from "framer-motion"
import { User, GraduationCap, Mail, Lock, Eye, EyeOff, LogIn, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { toast } from "@/hooks/use-toast"

export default function LoginPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const userType = searchParams.get("type") || "student"

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  })
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      if (userType === "faculty") {
        // Check faculty logins
        const facultyLogins = JSON.parse(localStorage.getItem("facultyLogins") || "[]")
        const faculty = facultyLogins.find((f: any) => f.email === formData.email && f.password === formData.password)

        if (faculty) {
          // Get full faculty data
          const facultyData = JSON.parse(localStorage.getItem("universityFaculty") || "[]")
          const fullFacultyData = facultyData.find((f: any) => f.email === formData.email)

          const sessionData = {
            ...faculty,
            ...fullFacultyData,
            userType: "faculty",
            loginTime: new Date().toISOString(),
          }

          localStorage.setItem("facultySession", JSON.stringify(sessionData))
          localStorage.setItem("currentUser", JSON.stringify(sessionData))
          localStorage.setItem("userType", "faculty")

          toast({
            title: "Login Successful",
            description: `Welcome back, ${faculty.name}!`,
          })

          setTimeout(() => {
            router.push("/dashboard")
          }, 1000)
        } else {
          throw new Error("Invalid credentials")
        }
      } else {
        // Check student logins
        const studentLogins = JSON.parse(localStorage.getItem("studentLogins") || "[]")
        const student = studentLogins.find((s: any) => s.email === formData.email && s.password === formData.password)

        if (student) {
          // Get full student data
          const studentsData = JSON.parse(localStorage.getItem("universityStudents") || "[]")
          const fullStudentData = studentsData.find((s: any) => s.email === formData.email)

          const sessionData = {
            ...student,
            ...fullStudentData,
            userType: "student",
            loginTime: new Date().toISOString(),
          }

          localStorage.setItem("studentSession", JSON.stringify(sessionData))
          localStorage.setItem("currentUser", JSON.stringify(sessionData))
          localStorage.setItem("userType", "student")

          toast({
            title: "Login Successful",
            description: `Welcome back, ${student.name}!`,
          })

          setTimeout(() => {
            router.push("/student-dashboard")
          }, 1000)
        } else {
          throw new Error("Invalid credentials")
        }
      }
    } catch (error) {
      toast({
        title: "Login Failed",
        description: "Invalid email or password. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push("/")}
            className="absolute top-4 left-4 text-gray-600 hover:bg-gray-100"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>

          <div className="flex items-center justify-center mb-4">
            {userType === "faculty" ? (
              <User className="h-12 w-12 text-blue-600" />
            ) : (
              <GraduationCap className="h-12 w-12 text-emerald-600" />
            )}
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {userType === "faculty" ? "Faculty" : "Student"} Login
          </h1>
          <p className="text-gray-600">Sign in to access your dashboard</p>
        </motion.div>

        {/* Login Form */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="shadow-xl border-0">
            <CardHeader>
              <CardTitle className="text-2xl font-bold text-gray-900 text-center">Welcome Back</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleLogin} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-gray-700">
                    Email Address
                  </Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="Enter your email"
                      value={formData.email}
                      onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password" className="text-gray-700">
                    Password
                  </Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      value={formData.password}
                      onChange={(e) => setFormData((prev) => ({ ...prev, password: e.target.value }))}
                      className="pl-10 pr-10"
                      required
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 hover:bg-transparent text-gray-400 hover:text-gray-600"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={isLoading}
                  className={`w-full font-semibold py-3 rounded-lg shadow-lg transform transition-all duration-200 hover:scale-105 ${
                    userType === "faculty"
                      ? "bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                      : "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700"
                  } text-white`}
                >
                  {isLoading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  ) : (
                    <LogIn className="h-5 w-5 mr-2" />
                  )}
                  {isLoading ? "Signing In..." : "Sign In"}
                </Button>
              </form>

              <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-blue-800 text-sm text-center">
                  <strong>Note:</strong>
                  <br />
                  Use credentials provided by university administration
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}
