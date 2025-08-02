"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import { BookOpen, Calendar, Clock, CheckCircle, AlertTriangle, FileText, Download, Upload, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface Assignment {
  id: string
  title: string
  description: string
  subject: string
  department: string
  dueDate: string
  status: "pending" | "submitted" | "graded" | "overdue"
  fileType: string
  maxMarks: number
  obtainedMarks?: number
  submissionDate?: string
  feedback?: string
  facultyId: string
}

export default function StudentAssignmentsPage() {
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  const [isLoading, setIsLoading] = useState(true)
  const [currentUser, setCurrentUser] = useState<any>(null)

  useEffect(() => {
    // Get current user
    const studentSession = localStorage.getItem("studentSession")
    if (studentSession) {
      try {
        const user = JSON.parse(studentSession)
        setCurrentUser(user)
        loadAssignments(user)
      } catch (error) {
        console.error("Error parsing student session:", error)
      }
    }
    setIsLoading(false)
  }, [])

  const loadAssignments = (user: any) => {
    try {
      // Get all assignments for the student's department
      const allAssignments = JSON.parse(localStorage.getItem("facultyAssignments") || "[]")
      const departmentAssignments = allAssignments.filter(
        (assignment: Assignment) => assignment.department === user.department && assignment.status === "published",
      )

      // Get student's submissions
      const allSubmissions = JSON.parse(localStorage.getItem("assignmentSubmissions") || "[]")
      const studentSubmissions = allSubmissions.filter((submission: any) => submission.studentId === user.id)

      // Merge assignments with submission status
      const assignmentsWithStatus = departmentAssignments.map((assignment: Assignment) => {
        const submission = studentSubmissions.find((sub: any) => sub.assignmentId === assignment.id)

        let status = "pending"
        if (submission) {
          if (submission.graded) {
            status = "graded"
          } else {
            status = "submitted"
          }
        } else if (new Date(assignment.dueDate) < new Date()) {
          status = "overdue"
        }

        return {
          ...assignment,
          status,
          submissionDate: submission?.submittedAt,
          obtainedMarks: submission?.grade,
          feedback: submission?.feedback,
        }
      })

      setAssignments(assignmentsWithStatus)
    } catch (error) {
      console.error("Error loading assignments:", error)
    }
  }

  const filteredAssignments = assignments.filter((assignment) => {
    const matchesSearch =
      assignment.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      assignment.subject.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = filterStatus === "all" || assignment.status === filterStatus

    return matchesSearch && matchesStatus
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case "submitted":
        return "bg-blue-100 text-blue-800"
      case "graded":
        return "bg-green-100 text-green-800"
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "overdue":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "submitted":
        return <CheckCircle className="h-4 w-4" />
      case "graded":
        return <CheckCircle className="h-4 w-4" />
      case "pending":
        return <Clock className="h-4 w-4" />
      case "overdue":
        return <AlertTriangle className="h-4 w-4" />
      default:
        return <Clock className="h-4 w-4" />
    }
  }

  const getDaysRemaining = (dueDate: string) => {
    const today = new Date()
    const due = new Date(dueDate)
    const diffTime = due.getTime() - today.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }

  const stats = [
    {
      title: "Total Assignments",
      value: assignments.length.toString(),
      icon: BookOpen,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      title: "Pending",
      value: assignments.filter((a) => a.status === "pending").length.toString(),
      icon: Clock,
      color: "text-yellow-600",
      bgColor: "bg-yellow-50",
    },
    {
      title: "Submitted",
      value: assignments.filter((a) => a.status === "submitted" || a.status === "graded").length.toString(),
      icon: CheckCircle,
      color: "text-green-600",
      bgColor: "bg-green-50",
    },
    {
      title: "Average Score",
      value:
        assignments.filter((a) => a.obtainedMarks).length > 0
          ? Math.round(
              assignments.filter((a) => a.obtainedMarks).reduce((sum, a) => sum + (a.obtainedMarks || 0), 0) /
                assignments.filter((a) => a.obtainedMarks).length,
            ).toString() + "%"
          : "N/A",
      icon: FileText,
      color: "text-green-600",
      bgColor: "bg-green-50",
    },
  ]

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
          <div className="space-y-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">My Assignments</h1>
        <p className="text-gray-600 mt-1">View and submit your assignments</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                    <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  </div>
                  <div className={`p-3 rounded-full ${stat.bgColor}`}>
                    <stat.icon className={`h-6 w-6 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Filters */}
      <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search assignments..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="submitted">Submitted</SelectItem>
                <SelectItem value="graded">Graded</SelectItem>
                <SelectItem value="overdue">Overdue</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Assignments List */}
      <div className="space-y-4">
        {filteredAssignments.length === 0 ? (
          <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
            <CardContent className="p-12 text-center">
              <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No assignments found</h3>
              <p className="text-gray-600">
                {searchTerm || filterStatus !== "all"
                  ? "Try adjusting your search or filters"
                  : "No assignments have been assigned yet"}
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredAssignments.map((assignment, index) => (
            <motion.div
              key={assignment.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm hover:shadow-xl transition-all duration-300">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-semibold text-gray-900">{assignment.title}</h3>
                        <Badge className={`${getStatusColor(assignment.status)} border-0`}>
                          <div className="flex items-center gap-1">
                            {getStatusIcon(assignment.status)}
                            {assignment.status.charAt(0).toUpperCase() + assignment.status.slice(1)}
                          </div>
                        </Badge>
                      </div>
                      <p className="text-gray-600 mb-3">{assignment.description}</p>
                      <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                        <div className="flex items-center gap-1">
                          <BookOpen className="h-4 w-4" />
                          {assignment.subject}
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          Due: {new Date(assignment.dueDate).toLocaleDateString()}
                        </div>
                        <div className="flex items-center gap-1">
                          <FileText className="h-4 w-4" />
                          {assignment.fileType.toUpperCase()} file required
                        </div>
                        {assignment.status === "pending" && (
                          <div
                            className={`flex items-center gap-1 ${
                              getDaysRemaining(assignment.dueDate) <= 1
                                ? "text-red-600"
                                : getDaysRemaining(assignment.dueDate) <= 3
                                  ? "text-orange-600"
                                  : "text-green-600"
                            }`}
                          >
                            <Clock className="h-4 w-4" />
                            {getDaysRemaining(assignment.dueDate) > 0
                              ? `${getDaysRemaining(assignment.dueDate)} days left`
                              : "Overdue"}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Progress and Score */}
                  {assignment.status === "graded" && assignment.obtainedMarks && (
                    <div className="mb-4 p-4 bg-green-50 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-green-800">Score</span>
                        <span className="text-sm font-bold text-green-800">
                          {assignment.obtainedMarks}/{assignment.maxMarks}
                        </span>
                      </div>
                      <Progress value={(assignment.obtainedMarks / assignment.maxMarks) * 100} className="h-2 mb-2" />
                      {assignment.feedback && (
                        <p className="text-sm text-green-700 mt-2">
                          <strong>Feedback:</strong> {assignment.feedback}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex flex-wrap gap-3">
                    {assignment.status === "pending" && (
                      <Link href={`/student-dashboard/assignments/submit/${assignment.id}`}>
                        <Button className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700">
                          <Upload className="h-4 w-4 mr-2" />
                          Submit Assignment
                        </Button>
                      </Link>
                    )}
                    {assignment.status === "submitted" && (
                      <Button variant="outline" disabled>
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Submitted on{" "}
                        {assignment.submissionDate && new Date(assignment.submissionDate).toLocaleDateString()}
                      </Button>
                    )}
                    {assignment.status === "graded" && (
                      <Button variant="outline">
                        <Download className="h-4 w-4 mr-2" />
                        Download Feedback
                      </Button>
                    )}
                    <Button variant="ghost">
                      <FileText className="h-4 w-4 mr-2" />
                      View Details
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))
        )}
      </div>
    </div>
  )
}
