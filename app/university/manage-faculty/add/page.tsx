"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import {
  ArrowLeft,
  ChevronRight,
  Users,
  User,
  Mail,
  Phone,
  GraduationCap,
  MapPin,
  Sparkles,
  Save,
  Eye,
  EyeOff,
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

const steps = [
  { id: 1, title: "Choose Department", icon: Users },
  { id: 2, title: "Faculty Details", icon: User },
  { id: 3, title: "Generate ID & Password", icon: Sparkles },
]

export default function AddFacultyPage() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [formData, setFormData] = useState({
    department: "",
    name: "",
    email: "",
    phone: "",
    qualification: "",
    address: "",
    facultyId: "",
    password: "",
  })

  const handleDepartmentSelect = (department: string) => {
    setFormData((prev) => ({ ...prev, department }))
    setCurrentStep(2)
  }

  const handleDetailsSubmit = () => {
    if (!formData.name || !formData.email || !formData.phone || !formData.qualification) {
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

  const generateFacultyId = async () => {
    setIsLoading(true)
    try {
      const response = await fetch("/api/gemini", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt: `Generate a unique faculty ID for ${formData.name} in ${departments.find((d) => d.id === formData.department)?.name} department. 
                   The ID should be professional, include department code, and be 8-12 characters long. 
                   Format: [DEPT_CODE][YEAR][UNIQUE_NUMBER]
                   Example: CSE2024001, AIDS2024002
                   Only return the ID, nothing else.`,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        let generatedId = data.content.trim().replace(/[^A-Z0-9]/g, "")

        // Fallback generation if AI fails
        if (!generatedId || generatedId.length < 6) {
          const deptCode = departments.find((d) => d.id === formData.department)?.code || "FAC"
          const year = new Date().getFullYear()
          const random = Math.floor(Math.random() * 999) + 1
          generatedId = `${deptCode}${year}${random.toString().padStart(3, "0")}`
        }

        setFormData((prev) => ({ ...prev, facultyId: generatedId }))
        toast({
          title: "Faculty ID Generated",
          description: `Generated ID: ${generatedId}`,
        })
      } else {
        throw new Error("Failed to generate ID")
      }
    } catch (error) {
      // Fallback generation
      const deptCode = departments.find((d) => d.id === formData.department)?.code || "FAC"
      const year = new Date().getFullYear()
      const random = Math.floor(Math.random() * 999) + 1
      const fallbackId = `${deptCode}${year}${random.toString().padStart(3, "0")}`

      setFormData((prev) => ({ ...prev, facultyId: fallbackId }))
      toast({
        title: "Faculty ID Generated",
        description: `Generated ID: ${fallbackId}`,
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleSaveFaculty = () => {
    if (!formData.facultyId || !formData.password) {
      toast({
        title: "Missing Information",
        description: "Please generate faculty ID and set password.",
        variant: "destructive",
      })
      return
    }

    // Save faculty to localStorage
    const existingFaculty = JSON.parse(localStorage.getItem("universityFaculty") || "[]")
    const newFaculty = {
      id: Date.now().toString(),
      ...formData,
      status: "active",
      createdAt: new Date().toISOString(),
    }

    existingFaculty.push(newFaculty)
    localStorage.setItem("universityFaculty", JSON.stringify(existingFaculty))

    // Also save to faculty login system
    const facultyLogins = JSON.parse(localStorage.getItem("facultyLogins") || "[]")
    facultyLogins.push({
      email: formData.email,
      password: formData.password,
      facultyId: formData.facultyId,
      name: formData.name,
      department: formData.department,
      userType: "faculty",
    })
    localStorage.setItem("facultyLogins", JSON.stringify(facultyLogins))

    toast({
      title: "Faculty Added Successfully",
      description: `${formData.name} has been added to ${departments.find((d) => d.id === formData.department)?.name}`,
    })

    router.push("/university/manage-faculty")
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
          <h1 className="text-3xl font-bold text-gray-900">Add New Faculty</h1>
          <p className="text-gray-600 mt-1">Add a new faculty member to the university</p>
        </div>
      </div>

      {/* Progress Steps */}
      <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div
                  className={`flex items-center gap-3 ${currentStep >= step.id ? "text-blue-600" : "text-gray-400"}`}
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      currentStep >= step.id ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-400"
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
                    className={`h-5 w-5 mx-4 ${currentStep > step.id ? "text-blue-600" : "text-gray-300"}`}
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
                <Users className="h-5 w-5 text-blue-600" />
                Choose Department
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {departments.map((dept) => (
                  <motion.div key={dept.id} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <Card
                      className="cursor-pointer transition-all duration-200 hover:shadow-lg border-2 hover:border-blue-300"
                      onClick={() => handleDepartmentSelect(dept.id)}
                    >
                      <CardContent className="p-6 text-center">
                        <Badge className="mb-3" variant="secondary">
                          {dept.code}
                        </Badge>
                        <h3 className="font-semibold text-gray-900 mb-2">{dept.name}</h3>
                        <p className="text-sm text-gray-600">Select this department</p>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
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
                <User className="h-5 w-5 text-blue-600" />
                Faculty Details
              </CardTitle>
              {selectedDepartment && (
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{selectedDepartment.code}</Badge>
                  <span className="text-sm text-gray-600">{selectedDepartment.name}</span>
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
                  <Label htmlFor="qualification">Qualification *</Label>
                  <div className="relative">
                    <GraduationCap className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      id="qualification"
                      placeholder="e.g., Ph.D in Computer Science"
                      value={formData.qualification}
                      onChange={(e) => setFormData((prev) => ({ ...prev, qualification: e.target.value }))}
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
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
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
                Generate Faculty ID & Set Password
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Faculty Preview */}
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 rounded-lg border border-blue-200">
                <h3 className="font-semibold text-gray-900 mb-4">Faculty Summary</h3>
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
                    <span className="text-gray-600">Email:</span>
                    <span className="ml-2 font-medium">{formData.email}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Phone:</span>
                    <span className="ml-2 font-medium">{formData.phone}</span>
                  </div>
                  <div className="md:col-span-2">
                    <span className="text-gray-600">Qualification:</span>
                    <span className="ml-2 font-medium">{formData.qualification}</span>
                  </div>
                </div>
              </div>

              {/* ID Generation */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="facultyId">Faculty ID</Label>
                  <div className="flex gap-2">
                    <Input
                      id="facultyId"
                      placeholder="Faculty ID will be generated"
                      value={formData.facultyId}
                      readOnly
                      className="bg-gray-50"
                    />
                    <Button
                      onClick={generateFacultyId}
                      disabled={isLoading}
                      className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                    >
                      {isLoading ? (
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <>
                          <Sparkles className="h-4 w-4 mr-2" />
                          Generate ID
                        </>
                      )}
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Set Password *</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter password for faculty login"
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
                    This password will be used by the faculty member to login to the system
                  </p>
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <Button variant="outline" onClick={() => setCurrentStep(2)}>
                  Back to Details
                </Button>
                <Button
                  onClick={handleSaveFaculty}
                  disabled={!formData.facultyId || !formData.password}
                  className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                >
                  <Save className="h-4 w-4 mr-2" />
                  Save Faculty
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  )
}
