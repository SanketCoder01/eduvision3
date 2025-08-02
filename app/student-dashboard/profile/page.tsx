"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { ArrowLeft, Camera, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { useToast } from "@/components/ui/use-toast"

export default function StudentProfilePage() {
  const { toast } = useToast()
  const [isEditing, setIsEditing] = useState(false)
  const [profile, setProfile] = useState({
    name: "", // Initialize with empty string
    email: "", // Initialize with empty string
    prn: "", // Initialize with empty string
    department: "", // Initialize with empty string
    programme: "", // Initialize with empty string
    batch: "", // Initialize with empty string
    admitted_year: "", // Initialize with empty string
    school: "", // Initialize with empty string
    phone: "", // Initialize with empty string
    photoUrl: null,
  })

  useEffect(() => {
    // Get user data from localStorage (from face authentication)
    const userData = localStorage.getItem("currentUser")
    if (userData) {
      try {
        const user = JSON.parse(userData)
        setProfile({
          name: user.name || "", // Ensure it's always a string
          email: user.email || "",
          prn: user.prn || "",
          department: user.department || "",
          programme: user.programme || "",
          batch: user.batch || "",
          admitted_year: user.admitted_year || "",
          school: user.school || "",
          phone: user.phone || "", // Default to empty string if not present
          photoUrl: user.photoUrl || null, // Keep null for photo if not present
        })
      } catch (error) {
        console.error("Failed to parse user data from localStorage", error)
        toast({
          title: "Error",
          description: "Failed to load profile data. Please try logging in again.",
          variant: "destructive",
        })
      }
    }
  }, [toast]) // Add toast to dependency array

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSave = () => {
    // Update localStorage with new data
    const userData = localStorage.getItem("currentUser")
    if (userData) {
      const user = JSON.parse(userData)
      const updatedUser = { ...user, ...profile }
      localStorage.setItem("currentUser", JSON.stringify(updatedUser))
    } else {
      // If no existing user, save the current profile as a new user
      localStorage.setItem("currentUser", JSON.stringify(profile))
    }

    setIsEditing(false)
    toast({
      title: "Profile Updated",
      description: "Your profile has been updated successfully.",
    })
  }

  const handlePhotoUpload = () => {
    // In a real app, this would open a file picker
    toast({
      title: "Feature Not Available",
      description: "Photo upload is not available in this demo.",
    })
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <Button variant="ghost" size="icon" className="mr-2" onClick={() => window.history.back()}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-2xl font-bold">My Profile</h1>
        </div>
        <Button
          onClick={() => (isEditing ? handleSave() : setIsEditing(true))}
          variant={isEditing ? "default" : "outline"}
          className={isEditing ? "bg-green-600 hover:bg-green-700" : ""}
        >
          {isEditing ? "Save Changes" : "Edit Profile"}
        </Button>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-8">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center"
            >
              <div className="relative">
                <div className="w-32 h-32 rounded-full bg-green-100 flex items-center justify-center overflow-hidden">
                  {profile.photoUrl ? (
                    <img
                      src={profile.photoUrl || "/placeholder.svg"}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="h-16 w-16 text-green-500" />
                  )}
                </div>
                {isEditing && (
                  <Button
                    size="icon"
                    className="absolute bottom-0 right-0 rounded-full bg-green-600 hover:bg-green-700"
                    onClick={handlePhotoUpload}
                  >
                    <Camera className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex-1 space-y-4"
            >
              <div className="grid gap-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  name="name"
                  value={profile.name}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className={!isEditing ? "bg-gray-50" : ""}
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={profile.email}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className={!isEditing ? "bg-gray-50" : ""}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="prn">PRN</Label>
                  <Input
                    id="prn"
                    name="prn"
                    value={profile.prn}
                    onChange={handleInputChange}
                    disabled={true}
                    className="bg-gray-50"
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="admitted_year">Year</Label>
                  <Input
                    id="admitted_year"
                    name="admitted_year"
                    value={profile.admitted_year}
                    onChange={handleInputChange}
                    disabled={true}
                    className="bg-gray-50"
                  />
                </div>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="programme">Programme</Label>
                <Input
                  id="programme"
                  name="programme"
                  value={profile.programme}
                  onChange={handleInputChange}
                  disabled={true}
                  className="bg-gray-50"
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="batch">Batch</Label>
                <Input
                  id="batch"
                  name="batch"
                  value={profile.batch}
                  onChange={handleInputChange}
                  disabled={true}
                  className="bg-gray-50"
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="school">School</Label>
                <Input
                  id="school"
                  name="school"
                  value={profile.school}
                  onChange={handleInputChange}
                  disabled={true}
                  className="bg-gray-50"
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  name="phone"
                  value={profile.phone}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className={!isEditing ? "bg-gray-50" : ""}
                />
              </div>
            </motion.div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
