"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { ArrowLeft, Save, Send, FileText, Sparkles, BookOpen, Settings } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "@/hooks/use-toast"

export default function CreateAssignmentPage() {
  const router = useRouter()
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [assignmentType, setAssignmentType] = useState<"normal" | "ai">("normal")
  const [isLoading, setIsLoading] = useState(false)

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    subject: "",
    department: "",
    dueDate: "",
    maxMarks: 100,
    fileType: "pdf",
    allowLateSubmission: false,
    allowResubmission: false,
    enablePlagiarismCheck: false,
    aiPrompt: "",
    difficulty: "medium",
    topics: [] as string[],
    estimatedTime: 60,
  })

  useEffect(() => {
    // Get current user
    const facultySession = localStorage.getItem("facultySession")
    if (facultySession) {
      try {
        const user = JSON.parse(facultySession)
        setCurrentUser(user)
        setFormData((prev) => ({
          ...prev,
          department: user.department || "",
        }))
      } catch (error) {
        console.error("Error parsing faculty session:", error)
        router.push("/login?type=faculty")
      }
    } else {
      router.push("/login?type=faculty")
    }
  }, [router])

  const handleSubmit = async (status: "draft" | "published") => {
    if (!formData.title || !formData.description || !formData.dueDate) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      })
      return
    }

    setIsLoading(true)

    try {
      const assignmentId = Date.now().toString()
      const newAssignment = {
        id: assignmentId,
        ...formData,
        facultyId: currentUser.id,
        status,
        submissions: 0,
        totalStudents: 0, // This would be calculated based on department students
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        type: assignmentType,
      }

      // Save to localStorage
      const existingAssignments = JSON.parse(localStorage.getItem("facultyAssignments") || "[]")
      existingAssignments.push(newAssignment)
      localStorage.setItem("facultyAssignments", JSON.stringify(existingAssignments))

      toast({
        title: status === "published" ? "Assignment Published" : "Assignment Saved",
        description:
          status === "published"
            ? "Your assignment has been published and is now visible to students."
            : "Your assignment has been saved as a draft.",
      })

      router.push("/dashboard/assignments")
    } catch (error) {
      console.error("Error creating assignment:", error)
      toast({
        title: "Error",
        description: "Failed to create assignment. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const generateAIAssignment = async () => {
    if (!formData.aiPrompt) {
      toast({
        title: "Missing Prompt",
        description: "Please enter an AI prompt to generate the assignment.",
        variant: "destructive",
      })
      return
    }

    setIsLoading(true)

    try {
      // Simulate AI generation
      await new Promise((resolve) => setTimeout(resolve, 2000))

      const generatedContent = {
        title: `AI Generated: ${formData.subject} Assignment`,
        description: `This assignment was generated based on your prompt: "${formData.aiPrompt}". It covers key concepts and provides practical exercises for students to demonstrate their understanding.`,
      }

      setFormData((prev) => ({
        ...prev,
        ...generatedContent,
      }))

      toast({
        title: "Assignment Generated",
        description: "AI has generated your assignment content. You can review and modify it before publishing.",
      })
    } catch (error) {
      console.error("Error generating AI assignment:", error)
      toast({
        title: "Generation Failed",
        description: "Failed to generate assignment. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="shrink-0">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Create Assignment</h1>
          <p className="text-gray-600 mt-1">Design and publish assignments for your students</p>
        </div>
      </div>

      {/* Assignment Type Selection */}
      <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Assignment Type
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Card
                className={`cursor-pointer transition-all duration-200 ${
                  assignmentType === "normal" ? "ring-2 ring-blue-500 bg-blue-50" : "hover:shadow-md"
                }`}
                onClick={() => setAssignmentType("normal")}
              >
                <CardContent className="p-6 text-center">
                  <FileText className="h-12 w-12 text-blue-600 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Normal Assignment</h3>
                  <p className="text-gray-600 text-sm">
                    Create a traditional assignment with custom content and requirements
                  </p>
                  {assignmentType === "normal" && <Badge className="mt-3 bg-blue-600">Selected</Badge>}
                </CardContent>
              </Card>
            </motion.div>

            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Card
                className={`cursor-pointer transition-all duration-200 ${
                  assignmentType === "ai" ? "ring-2 ring-purple-500 bg-purple-50" : "hover:shadow-md"
                }`}
                onClick={() => setAssignmentType("ai")}
              >
                <CardContent className="p-6 text-center">
                  <Sparkles className="h-12 w-12 text-purple-600 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">AI-Powered Assignment</h3>
                  <p className="text-gray-600 text-sm">
                    Generate assignment content using AI based on your prompts and requirements
                  </p>
                  {assignmentType === "ai" && <Badge className="mt-3 bg-purple-600">Selected</Badge>}
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </CardContent>
      </Card>

      {/* Assignment Form */}
      <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Assignment Details
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="basic" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="basic">Basic Info</TabsTrigger>
              <TabsTrigger value="content">Content</TabsTrigger>
              <TabsTrigger value="settings">Settings</TabsTrigger>
            </TabsList>

            <TabsContent value="basic" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="title">Assignment Title *</Label>
                  <Input
                    id="title"
                    placeholder="Enter assignment title"
                    value={formData.title}
                    onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="subject">Subject *</Label>
                  <Input
                    id="subject"
                    placeholder="Enter subject name"
                    value={formData.subject}
                    onChange={(e) => setFormData((prev) => ({ ...prev, subject: e.target.value }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="department">Department</Label>
                  <Input id="department" value={formData.department} disabled className="bg-gray-50" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="dueDate">Due Date *</Label>
                  <Input
                    id="dueDate"
                    type="datetime-local"
                    value={formData.dueDate}
                    onChange={(e) => setFormData((prev) => ({ ...prev, dueDate: e.target.value }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="maxMarks">Maximum Marks</Label>
                  <Input
                    id="maxMarks"
                    type="number"
                    min="1"
                    value={formData.maxMarks}
                    onChange={(e) => setFormData((prev) => ({ ...prev, maxMarks: Number.parseInt(e.target.value) }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="fileType">File Type</Label>
                  <Select
                    value={formData.fileType}
                    onValueChange={(value) => setFormData((prev) => ({ ...prev, fileType: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pdf">PDF</SelectItem>
                      <SelectItem value="doc">DOC/DOCX</SelectItem>
                      <SelectItem value="zip">ZIP</SelectItem>
                      <SelectItem value="txt">TXT</SelectItem>
                      <SelectItem value="any">Any File Type</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="content" className="space-y-6">
              {assignmentType === "ai" && (
                <div className="space-y-4 p-4 bg-purple-50 rounded-lg border border-purple-200">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-purple-600" />
                    <h3 className="font-semibold text-purple-900">AI Assignment Generator</h3>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="aiPrompt">AI Prompt *</Label>
                    <Textarea
                      id="aiPrompt"
                      placeholder="Describe what kind of assignment you want to create. For example: 'Create a programming assignment about data structures focusing on linked lists and arrays, suitable for intermediate level students'"
                      value={formData.aiPrompt}
                      onChange={(e) => setFormData((prev) => ({ ...prev, aiPrompt: e.target.value }))}
                      rows={4}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="difficulty">Difficulty Level</Label>
                      <Select
                        value={formData.difficulty}
                        onValueChange={(value) => setFormData((prev) => ({ ...prev, difficulty: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="beginner">Beginner</SelectItem>
                          <SelectItem value="intermediate">Intermediate</SelectItem>
                          <SelectItem value="advanced">Advanced</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="estimatedTime">Estimated Time (minutes)</Label>
                      <Input
                        id="estimatedTime"
                        type="number"
                        min="15"
                        step="15"
                        value={formData.estimatedTime}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, estimatedTime: Number.parseInt(e.target.value) }))
                        }
                      />
                    </div>
                  </div>

                  <Button
                    onClick={generateAIAssignment}
                    disabled={isLoading || !formData.aiPrompt}
                    className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                  >
                    {isLoading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4 mr-2" />
                        Generate Assignment
                      </>
                    )}
                  </Button>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="description">Assignment Description *</Label>
                <Textarea
                  id="description"
                  placeholder="Provide detailed instructions for the assignment"
                  value={formData.description}
                  onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                  rows={6}
                />
              </div>
            </TabsContent>

            <TabsContent value="settings" className="space-y-6">
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Allow Late Submission</Label>
                    <p className="text-sm text-gray-600">Students can submit after the due date</p>
                  </div>
                  <Switch
                    checked={formData.allowLateSubmission}
                    onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, allowLateSubmission: checked }))}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Allow Resubmission</Label>
                    <p className="text-sm text-gray-600">Students can resubmit their work</p>
                  </div>
                  <Switch
                    checked={formData.allowResubmission}
                    onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, allowResubmission: checked }))}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Enable Plagiarism Check</Label>
                    <p className="text-sm text-gray-600">Automatically check for plagiarism</p>
                  </div>
                  <Switch
                    checked={formData.enablePlagiarismCheck}
                    onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, enablePlagiarismCheck: checked }))}
                  />
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 justify-end">
        <Button
          variant="outline"
          onClick={() => handleSubmit("draft")}
          disabled={isLoading}
          className="flex items-center gap-2"
        >
          <Save className="h-4 w-4" />
          Save as Draft
        </Button>
        <Button
          onClick={() => handleSubmit("published")}
          disabled={isLoading}
          className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
        >
          <Send className="h-4 w-4" />
          Publish Assignment
        </Button>
      </div>
    </div>
  )
}
