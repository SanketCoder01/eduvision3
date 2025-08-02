"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import {
  ArrowLeft,
  ChevronRight,
  GraduationCap,
  User,
  Mail,
  Phone,
  MapPin,
  Sparkles,
  Save,
  Eye,
  EyeOff,
  Calendar,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { toast } from "@/hooks/use-toast"

const departments = [
  { id: "cse", name: "Computer Science & Engineering", code: "CSE" },
  { id: "cy", name: "Cyber Security", code: "CY" },
  { id: "aids", name: "Artificial Intelligence & Data Science", code: "AIDS" },
  { id: "aiml", name: "Artificial Intelligence & Machine Learning", code: "AIML" },
]

const years = ["First Year", "Second Year", "Third Year", "Fourth Year"]

const steps = [
  { id: 1, title: "Choose Department & Year", icon: GraduationCap },
  { id: 2, title: "Student Details", icon: User },
  { id: 3, title: "Generate ID & Password", icon: Sparkles },
]

export default function AddStudentPage() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [formData, setFormData] = useState({
    department: "",
    year: "",
    name: "",
    email: "",
    phone: "",
    dateOfBirth: "",
    address: "",
    parentName: "",
    parentPhone: "",
    studentId: "",
    prn: "",
    password: "",
  })

  const handleDepartmentYearSelect = () => {
    if (!formData.department || !formData.year) {
      toast({
        title: "Missing Selection",
        description: "Please select both department and year.",
        variant: "destructive",
      })
      return
    }
    setCurrentStep(2)
  }

  const handleDetailsSubmit = () => {
    if (!formData.name || !formData.email || !formData.phone || !formData.dateOfBirth) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      })
      return
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(formData.email)) {
      toast({
        title: "Invalid Email",
        description: "Please enter a valid email address.",
        variant: "destructive",
      })
      return
    }

    // Phone validation
    const phoneRegex = /^[0-9]{10}$/
    if (!phoneRegex.test(formData.phone.replace(/\D/g, ""))) {
      toast({
        title: "Invalid Phone",
        description: "Please enter a valid 10-digit phone number.",
        variant: "destructive",
      })
      return
    }

    setCurrentStep(3)
  }

  const generateStudentIds = async () => {
    setIsLoading(true)
    try {
      const response = await fetch("/api/gemini", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt: `Generate a unique student ID and PRN for ${formData.name} in ${departments.find((d) => d.id === formData.department)?.name} department, ${formData.year}.
                   Student ID format: [YEAR][DEPT_CODE][UNIQUE_NUMBER] (e.g., 2024CSE001)
                   PRN format: [YEAR]U[DEPT_CODE][UNIQUE_NUMBER] (e.g., 2024UCSE001)
                   Only return: StudentID: [ID], PRN: [PRN]`,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        const content = data.content.trim()

        // Extract IDs from response
        const studentIdMatch = content.match(/StudentID:\s*([A-Z0-9]+)/i)
        const prnMatch = content.match(/PRN:\s*([A-Z0-9]+)/i)

        let studentId = studentIdMatch ? studentIdMatch[1] : ""
        let prn = prnMatch ? prnMatch[1] : ""

        // Fallback generation if AI fails
        if (!studentId || !prn) {
          const deptCode = departments.find((d) => d.id === formData.department)?.code || "STU"
          const year = new Date().getFullYear()
          const random = Math.floor(Math.random() * 999) + 1
          studentId = `${year}${deptCode}${random.toString().padStart(3, "0")}`
          prn = `${year}U${deptCode}${random.toString().padStart(3, "0")}`
        }

        setFormData((prev) => ({ ...prev, studentId, prn }))
        toast({
          title: "Student IDs Generated",
          description: `Generated Student ID: ${studentId}, PRN: ${prn}`,
        })
      } else {
        throw new Error("Failed to generate IDs")
      }
    } catch (error) {
      // Fallback generation
      const deptCode = departments.find((d) => d.id === formData.department)?.code || "STU"
      const year = new Date().getFullYear()
      const random = Math.floor(Math.random() * 999) + 1
      const studentId = `${year}${deptCode}${random.toString().padStart(3, "0")}`
      const prn = `${year}U${deptCode}${random.toString().padStart(3, "0")}`

      setFormData((prev) => ({ ...prev, studentId, prn }))
      toast({
        title: "Student IDs Generated",
        description: `Generated Student ID: ${studentId}, PRN: ${prn}`,
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleSaveStudent = () => {
    if (!formData.studentId || !formData.prn || !formData.password) {
      toast({
        title: "Missing Information",
        description: "Please generate student IDs and set password.",
        variant: "destructive",
      })
      return
    }

    // Save student to localStorage
    const existingStudents = JSON.parse(localStorage.getItem("universityStudents") || "[]")
    const newStudent = {
      id: Date.now().toString(),
      ...formData,
      status: "active",
      createdAt: new Date().toISOString(),
    }

    existingStudents.push(newStudent)
    localStorage.setItem("universityStudents", JSON.stringify(existingStudents))

    // Also save to student login system
    const studentLogins = JSON.parse(localStorage.getItem("studentLogins") || "[]")
    studentLogins.push({
      email: formData.email,
      password: formData.password,
      studentId: formData.studentId,
      prn: formData.prn,
      name: formData.name,
      department: formData.department,
      year: formData.year,
      userType: "student",
    })
    localStorage.setItem("studentLogins", JSON.stringify(studentLogins))

    toast({
      title: "Student Added Successfully",
      description: `${formData.name} has been enrolled in ${departments.find((d) => d.id === formData.department)?.name}`,
    })

    router.push("/university/manage-students")
  }

  const selectedDepartment = departments.find((d) => d.id === formData.department)

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => router.back()} className="hover:bg-gray-100">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Add New Student</h1>
          <p className="text-gray-600 mt-1">Enroll a new student in the university</p>
        </div>
      </div>

      {/* Progress Steps */}
      <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div
                  className={`flex items-center gap-3 ${currentStep >= step.id ? "text-green-600" : "text-gray-400"}`}
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      currentStep >= step.id ? "bg-green-600 text-white" : "bg-gray-200 text-gray-400"
                    }`}
                  >
                    <step.icon className="h-5 w-5" />
                  </div>
                  <div className="hidden md:block">
                    <p className="font-medium">{step.title}</p>
                  </div>
                </div>
                {index < steps.length - 1 && (
                  <ChevronRight
                    className={`h-5 w-5 mx-4 ${currentStep > step.id ? "text-green-600" : "text-gray-300"}`}
                  />
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Step Content */}
      {currentStep === 1 && (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
          <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-green-600" />
                Choose Department & Year
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label className="text-base font-medium mb-4 block">Select Department</Label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {departments.map((dept) => (
                    <motion.div key={dept.id} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                      <Card
                        className={`cursor-pointer transition-all duration-200 hover:shadow-lg border-2 ${
                          formData.department === dept.id ? "border-green-500 bg-green-50" : "hover:border-green-300"
                        }`}
                        onClick={() => setFormData((prev) => ({ ...prev, department: dept.id }))}
                      >
                        <CardContent className="p-6 text-center">
                          <Badge className="mb-3" variant="secondary">
                            {dept.code}
                          </Badge>
                          <h3 className="font-semibold text-gray-900 mb-2">{dept.name}</h3>
                          {formData.department === dept.id && (
                            <Badge className="bg-green-100 text-green-700">Selected</Badge>
                          )}
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </div>

              <div>
                <Label className="text-base font-medium mb-4 block">Select Academic Year</Label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {years.map((year) => (
                    <motion.div key={year} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                      <Card
                        className={`cursor-pointer transition-all duration-200 hover:shadow-lg border-2 ${
                          formData.year === year ? "border-green-500 bg-green-50" : "hover:border-green-300"
                        }`}
                        onClick={() => setFormData((prev) => ({ ...prev, year }))}
                      >
                        <CardContent className="p-6 text-center">
                          <Calendar className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                          <h3 className="font-semibold text-gray-900 mb-2">{year}</h3>
                          {formData.year === year && <Badge className="bg-green-100 text-green-700">Selected</Badge>}
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end">
                <Button
                  onClick={handleDepartmentYearSelect}
                  disabled={!formData.department || !formData.year}
                  className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                >
                  Continue to Student Details
                  <ChevronRight className="h-4 w-4 ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {currentStep === 2 && (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
          <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5 text-green-600" />
                Student Details
              </CardTitle>
              {selectedDepartment && (
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{selectedDepartment.code}</Badge>
                  <span className="text-sm text-gray-600">{selectedDepartment.name}</span>
                  <Badge variant="outline">{formData.year}</Badge>
                </div>
              )}
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name *</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      id="name"
                      placeholder="Enter full name"
                      value={formData.name}
                      onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                      className="pl-10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email Address *</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="Enter email address"
                      value={formData.email}
                      onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                      className="pl-10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number *</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      id="phone"
                      placeholder="Enter phone number"
                      value={formData.phone}
                      onChange={(e) => setFormData((prev) => ({ ...prev, phone: e.target.value }))}
                      className="pl-10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="dateOfBirth">Date of Birth *</Label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      id="dateOfBirth"
                      type="date"
                      value={formData.dateOfBirth}
                      onChange={(e) => setFormData((prev) => ({ ...prev, dateOfBirth: e.target.value }))}
                      className="pl-10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="parentName">Parent/Guardian Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      id="parentName"
                      placeholder="Enter parent/guardian name"
                      value={formData.parentName}
                      onChange={(e) => setFormData((prev) => ({ ...prev, parentName: e.target.value }))}
                      className="pl-10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="parentPhone">Parent/Guardian Phone</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      id="parentPhone"
                      placeholder="Enter parent/guardian phone"
                      value={formData.parentPhone}
                      onChange={(e) => setFormData((prev) => ({ ...prev, parentPhone: e.target.value }))}
                      className="pl-10"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Textarea
                    id="address"
                    placeholder="Enter complete address"
                    value={formData.address}
                    onChange={(e) => setFormData((prev) => ({ ...prev, address: e.target.value }))}
                    className="pl-10 min-h-20"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <Button
                  onClick={handleDetailsSubmit}
                  className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                >
                  Continue to ID Generation
                  <ChevronRight className="h-4 w-4 ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {currentStep === 3 && (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
          <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-purple-600" />
                Generate Student ID & Set Password
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Student Preview */}
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-6 rounded-lg border border-green-200">
                <h3 className="font-semibold text-gray-900 mb-4">Student Summary</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Name:</span>
                    <span className="ml-2 font-medium">{formData.name}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Department:</span>
                    <span className="ml-2 font-medium">{selectedDepartment?.name}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Year:</span>
                    <span className="ml-2 font-medium">{formData.year}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Email:</span>
                    <span className="ml-2 font-medium">{formData.email}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Phone:</span>
                    <span className="ml-2 font-medium">{formData.phone}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Date of Birth:</span>
                    <span className="ml-2 font-medium">{formData.dateOfBirth}</span>
                  </div>
                </div>
              </div>

              {/* ID Generation */}
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="studentId">Student ID</Label>
                    <Input
                      id="studentId"
                      placeholder="Student ID will be generated"
                      value={formData.studentId}
                      readOnly
                      className="bg-gray-50"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="prn">PRN (Permanent Registration Number)</Label>
                    <Input
                      id="prn"
                      placeholder="PRN will be generated"
                      value={formData.prn}
                      readOnly
                      className="bg-gray-50"
                    />
                  </div>
                </div>

                <div className="flex justify-center">
                  <Button
                    onClick={generateStudentIds}
                    disabled={isLoading}
                    className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                  >
                    {isLoading ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                    ) : (
                      <Sparkles className="h-4 w-4 mr-2" />
                    )}
                    Generate Student IDs
                  </Button>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Set Password *</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter password for student login"
                      value={formData.password}
                      onChange={(e) => setFormData((prev) => ({ ...prev, password: e.target.value }))}
                      className="pr-10"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                  <p className="text-xs text-gray-500">
                    This password will be used by the student to login to the system
                  </p>
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <Button variant="outline" onClick={() => setCurrentStep(2)}>
                  Back to Details
                </Button>
                <Button
                  onClick={handleSaveStudent}
                  disabled={!formData.studentId || !formData.prn || !formData.password}
                  className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                >
                  <Save className="h-4 w-4 mr-2" />
                  Save Student
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  )
}
