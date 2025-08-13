"use client"

import type React from "react"
import { useState, useEffect, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Search,
  MapPin,
  Clock,
  Calendar,
  Users,
  Heart,
  Activity,
  Wind,
  User,
  Settings,
  Filter,
  ChevronLeft,
  ChevronRight,
  X,
  Bell,
  Award,
  Camera,
  Newspaper,
  RefreshCw,
  SlidersHorizontal,
} from "lucide-react"

interface UserProfile {
  name: string
  email: string
  phone?: string
  dateOfBirth?: string
  location?: string
  avatar?: string
  bio?: string
  height?: number
  weight?: number
  bloodType?: string
  emergencyContact?: string
  healthGoals?: string[]
  preferences: {
    notifications: boolean
    darkMode: boolean
    language: string
    units: "metric" | "imperial"
  }
  healthStats: {
    steps: number
    water: number
    sleep: number
    heartRate: number
  }
  achievements: string[]
}

interface WeatherData {
  temperature: number
  description: string
  humidity: number
  windSpeed: number
  feelsLike: number
  icon: string
}

interface AirQualityData {
  aqi: number
  status: string
  pm25: number
  pm10: number
}

interface NewsArticle {
  title: string
  description: string
  url: string
  publishedAt: string
  source: { name: string }
}

interface HealthEvent {
  title: string
  description: string
  date: string
  time: string
  location: string
  attendees: number
  type: string
}

export default function HealthMandu() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [activeTab, setActiveTab] = useState("health-centre")
  // Added global search state
  const [globalSearch, setGlobalSearch] = useState("")
  const [user, setUser] = useState<UserProfile>({
    name: "",
    email: "",
    preferences: {
      notifications: true,
      darkMode: false,
      language: "en",
      units: "metric",
    },
    healthStats: {
      steps: 8420,
      water: 6,
      sleep: 7.5,
      heartRate: 72,
    },
    achievements: ["Early Bird", "Hydration Hero", "Step Master"],
  })
  const [showProfile, setShowProfile] = useState(false)

  // Added real-time data states
  const [weather, setWeather] = useState<WeatherData | null>(null)
  const [airQuality, setAirQuality] = useState<AirQualityData | null>(null)
  const [news, setNews] = useState<NewsArticle[]>([])
  const [loading, setLoading] = useState({
    weather: true,
    airQuality: true,
    news: true,
  })

  const [currentEventIndex, setCurrentEventIndex] = useState(0)

  const healthEvents: HealthEvent[] = [
    {
      title: "Free Health Checkup Camp",
      description:
        "Comprehensive health screening including blood pressure, diabetes, and BMI checks by qualified medical professionals.",
      date: "Dec 15, 2024",
      time: "9:00 AM - 4:00 PM",
      location: "Ratna Park Community Center",
      attendees: 156,
      type: "Free",
    },
    {
      title: "Yoga & Meditation Workshop",
      description:
        "Learn traditional yoga poses and meditation techniques to improve mental health and physical flexibility.",
      date: "Dec 18, 2024",
      time: "6:00 AM - 8:00 AM",
      location: "Garden of Dreams",
      attendees: 89,
      type: "Paid",
    },
    {
      title: "Mental Health Awareness Seminar",
      description:
        "Expert-led discussion on mental health challenges, coping strategies, and available support resources in Kathmandu.",
      date: "Dec 20, 2024",
      time: "2:00 PM - 5:00 PM",
      location: "Nepal Medical College",
      attendees: 234,
      type: "Free",
    },
    {
      title: "Healthy Cooking Workshop",
      description:
        "Learn to prepare nutritious Nepali meals with local ingredients. Includes recipe booklet and cooking demonstration.",
      date: "Dec 22, 2024",
      time: "10:00 AM - 1:00 PM",
      location: "Kathmandu Culinary Institute",
      attendees: 67,
      type: "Paid",
    },
    {
      title: "Community Walking Marathon",
      description:
        "Join fellow health enthusiasts for a 5km community walk around Kathmandu's historic sites. All fitness levels welcome.",
      date: "Dec 25, 2024",
      time: "6:30 AM - 9:00 AM",
      location: "Durbar Square (Starting Point)",
      attendees: 312,
      type: "Free",
    },
  ]

  // Added data fetching functions
  const fetchWeather = async () => {
    try {
      setLoading((prev) => ({ ...prev, weather: true }))
      const response = await fetch("/api/weather")
      const data = await response.json()
      setWeather(data)
    } catch (error) {
      console.error("Failed to fetch weather:", error)
    } finally {
      setLoading((prev) => ({ ...prev, weather: false }))
    }
  }

  const fetchAirQuality = async () => {
    try {
      setLoading((prev) => ({ ...prev, airQuality: true }))
      const response = await fetch("/api/air-quality")
      const data = await response.json()
      setAirQuality(data)
    } catch (error) {
      console.error("Failed to fetch air quality:", error)
    } finally {
      setLoading((prev) => ({ ...prev, airQuality: false }))
    }
  }

  const fetchNews = async () => {
    try {
      setLoading((prev) => ({ ...prev, news: true }))
      const response = await fetch("/api/health-news")
      const data = await response.json()
      setNews(data.articles)
    } catch (error) {
      console.error("Failed to fetch news:", error)
    } finally {
      setLoading((prev) => ({ ...prev, news: false }))
    }
  }

  // Added useEffect to fetch data on mount and set up refresh interval
  useEffect(() => {
    if (isAuthenticated) {
      fetchWeather()
      fetchAirQuality()
      fetchNews()

      // Refresh data every 10 minutes
      const interval = setInterval(() => {
        fetchWeather()
        fetchAirQuality()
      }, 600000)

      // Refresh news every 30 minutes
      const newsInterval = setInterval(fetchNews, 1800000)

      return () => {
        clearInterval(interval)
        clearInterval(newsInterval)
      }
    }
  }, [isAuthenticated])

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentEventIndex((prev) => (prev === healthEvents.length - 1 ? 0 : prev + 1))
    }, 5000) // Auto-advance every 5 seconds

    return () => clearInterval(interval)
  }, [healthEvents.length])

  // Mock authentication with enhanced profile
  const handleLogin = (email: string, password: string) => {
    setUser((prev) => ({
      ...prev,
      name: "John Doe",
      email,
      phone: "+977-9841234567",
      location: "Kathmandu, Nepal",
      bio: "Health enthusiast living in Kathmandu",
      height: 175,
      weight: 70,
      bloodType: "O+",
      healthGoals: ["Lose Weight", "Build Muscle", "Improve Cardio"],
    }))
    setIsAuthenticated(true)
  }

  const handleSignup = (name: string, email: string, password: string) => {
    setUser((prev) => ({ ...prev, name, email }))
    setIsAuthenticated(true)
  }

  const handleProfileUpdate = (updates: Partial<UserProfile>) => {
    setUser((prev) => ({ ...prev, ...updates }))
  }

  const getAQIColor = (aqi: number) => {
    switch (aqi) {
      case 1:
        return "text-green-600 bg-green-100"
      case 2:
        return "text-yellow-600 bg-yellow-100"
      case 3:
        return "text-orange-600 bg-orange-100"
      case 4:
        return "text-red-600 bg-red-100"
      case 5:
        return "text-purple-600 bg-purple-100"
      default:
        return "text-gray-600 bg-gray-100"
    }
  }

  if (!isAuthenticated) {
    return <AuthScreen onLogin={handleLogin} onSignup={handleSignup} />
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <Heart className="h-8 w-8 text-green-600" />
              <h1 className="text-2xl font-bold text-gray-900">HealthMandu</h1>
            </div>

            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                {/* Enhanced global search with state management */}
                <Input
                  placeholder="Search health services..."
                  className="pl-10 w-64"
                  value={globalSearch}
                  onChange={(e) => setGlobalSearch(e.target.value)}
                />
                {globalSearch && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="absolute right-2 top-1/2 transform -translate-y-1/2 h-6 w-6 p-0"
                    onClick={() => setGlobalSearch("")}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                )}
              </div>
              <Button variant="ghost" size="sm">
                <Bell className="h-4 w-4" />
                <Badge className="ml-1 h-2 w-2 p-0 bg-red-500" />
              </Button>
              <Dialog open={showProfile} onOpenChange={setShowProfile}>
                <DialogTrigger asChild>
                  <Button variant="ghost" size="sm" className="flex items-center space-x-2">
                    <Avatar className="h-6 w-6">
                      <AvatarImage src={user.avatar || "/placeholder.svg"} />
                      <AvatarFallback>
                        {user.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>
                    <span className="hidden md:inline">{user.name}</span>
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                  <ProfileModal user={user} onUpdate={handleProfileUpdate} />
                </DialogContent>
              </Dialog>
              <Button variant="ghost" size="sm">
                <Settings className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome back, {user.name}!</h2>
              <p className="text-gray-600">Your health and wellness companion for Kathmandu</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">Today's Health Score</p>
              <div className="flex items-center space-x-2">
                <Progress value={78} className="w-20" />
                <span className="text-2xl font-bold text-green-600">78%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Updated stats cards with real-time data */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Activity className="h-6 w-6 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Steps Today</p>
                  <p className="text-2xl font-bold text-gray-900">{user.healthStats.steps.toLocaleString()}</p>
                  <p className="text-xs text-green-600">+12% from yesterday</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <MapPin className="h-6 w-6 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Weather</p>
                  {loading.weather ? (
                    <Skeleton className="h-8 w-16" />
                  ) : weather ? (
                    <>
                      <p className="text-2xl font-bold text-gray-900">{weather.temperature}°C</p>
                      <p className="text-xs text-gray-500 capitalize">{weather.description}</p>
                    </>
                  ) : (
                    <p className="text-2xl font-bold text-gray-900">--°C</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className={`p-2 rounded-lg ${airQuality ? getAQIColor(airQuality.aqi) : "bg-gray-100"}`}>
                  <Wind className="h-6 w-6" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Air Quality</p>
                  {loading.airQuality ? (
                    <Skeleton className="h-8 w-20" />
                  ) : airQuality ? (
                    <>
                      <p className="text-2xl font-bold text-gray-900">{airQuality.status}</p>
                      <p className="text-xs text-gray-500">PM2.5: {airQuality.pm25} μg/m³</p>
                    </>
                  ) : (
                    <p className="text-2xl font-bold text-gray-900">--</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-red-100 rounded-lg">
                  <Heart className="h-6 w-6 text-red-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Heart Rate</p>
                  <p className="text-2xl font-bold text-gray-900">{user.healthStats.heartRate}</p>
                  <p className="text-xs text-gray-500">bpm</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Added real-time news section */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold flex items-center space-x-2">
              <Newspaper className="h-5 w-5" />
              <span>Health News</span>
            </h3>
            <Button variant="outline" size="sm" onClick={fetchNews} disabled={loading.news}>
              <RefreshCw className={`h-4 w-4 ${loading.news ? "animate-spin" : ""}`} />
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {loading.news
              ? Array.from({ length: 3 }).map((_, index) => (
                  <Card key={index}>
                    <CardContent className="p-4">
                      <Skeleton className="h-4 w-full mb-2" />
                      <Skeleton className="h-3 w-3/4 mb-2" />
                      <Skeleton className="h-3 w-1/2" />
                    </CardContent>
                  </Card>
                ))
              : news.slice(0, 3).map((article, index) => (
                  <Card key={index} className="hover:shadow-md transition-shadow cursor-pointer">
                    <CardContent className="p-4">
                      <h4 className="font-semibold text-sm mb-2 line-clamp-2">{article.title}</h4>
                      <p className="text-xs text-gray-600 mb-2 line-clamp-2">{article.description}</p>
                      <div className="flex justify-between items-center text-xs text-gray-500">
                        <span>{article.source.name}</span>
                        <span>{new Date(article.publishedAt).toLocaleDateString()}</span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
          </div>
        </div>

        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold flex items-center space-x-2">
              <Calendar className="h-5 w-5" />
              <span>Upcoming Health Events</span>
            </h3>
            <Button variant="outline" size="sm">
              View All Events
            </Button>
          </div>

          <div className="relative">
            <div className="overflow-hidden rounded-lg">
              <div
                className="flex transition-transform duration-500 ease-in-out"
                style={{ transform: `translateX(-${currentEventIndex * 100}%)` }}
              >
                {healthEvents.map((event, index) => (
                  <div key={index} className="w-full flex-shrink-0">
                    <Card className="mx-2 hover:shadow-lg transition-shadow">
                      <CardContent className="p-6">
                        <div className="flex flex-col md:flex-row md:items-center md:space-x-6">
                          <div className="flex-shrink-0 mb-4 md:mb-0">
                            <div className="w-16 h-16 bg-gradient-to-br from-green-400 to-blue-500 rounded-lg flex items-center justify-center">
                              <Calendar className="h-8 w-8 text-white" />
                            </div>
                          </div>

                          <div className="flex-grow">
                            <div className="flex flex-col md:flex-row md:items-start md:justify-between">
                              <div className="mb-4 md:mb-0">
                                <h4 className="text-xl font-semibold text-gray-900 mb-2">{event.title}</h4>
                                <p className="text-gray-600 mb-3">{event.description}</p>

                                <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                                  <div className="flex items-center space-x-1">
                                    <Calendar className="h-4 w-4" />
                                    <span>{event.date}</span>
                                  </div>
                                  <div className="flex items-center space-x-1">
                                    <Clock className="h-4 w-4" />
                                    <span>{event.time}</span>
                                  </div>
                                  <div className="flex items-center space-x-1">
                                    <MapPin className="h-4 w-4" />
                                    <span>{event.location}</span>
                                  </div>
                                  <div className="flex items-center space-x-1">
                                    <Users className="h-4 w-4" />
                                    <span>{event.attendees} attending</span>
                                  </div>
                                </div>
                              </div>

                              <div className="flex flex-col space-y-2">
                                <Badge variant={event.type === "Free" ? "secondary" : "default"}>{event.type}</Badge>
                                <Button size="sm" className="bg-green-600 hover:bg-green-700">
                                  Register Now
                                </Button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                ))}
              </div>
            </div>

            {/* Carousel Navigation */}
            <Button
              variant="outline"
              size="sm"
              className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-white/80 hover:bg-white"
              onClick={() => setCurrentEventIndex((prev) => (prev === 0 ? healthEvents.length - 1 : prev - 1))}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>

            <Button
              variant="outline"
              size="sm"
              className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-white/80 hover:bg-white"
              onClick={() => setCurrentEventIndex((prev) => (prev === healthEvents.length - 1 ? 0 : prev + 1))}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>

            {/* Carousel Indicators */}
            <div className="flex justify-center space-x-2 mt-4">
              {healthEvents.map((_, index) => (
                <button
                  key={index}
                  className={`w-2 h-2 rounded-full transition-colors ${
                    index === currentEventIndex ? "bg-green-600" : "bg-gray-300"
                  }`}
                  onClick={() => setCurrentEventIndex(index)}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold">Recent Achievements</h3>
            <Button variant="outline" size="sm">
              View All
            </Button>
          </div>
          <div className="flex space-x-2">
            {user.achievements.map((achievement, index) => (
              <Badge key={index} variant="secondary" className="flex items-center space-x-1">
                <Award className="h-3 w-3" />
                <span>{achievement}</span>
              </Badge>
            ))}
          </div>
        </div>

        {/* Main Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="health-centre">Health Centre</TabsTrigger>
            <TabsTrigger value="wellness-spot">Wellness Spot</TabsTrigger>
            <TabsTrigger value="diet">Diet</TabsTrigger>
          </TabsList>

          <TabsContent value="health-centre" className="mt-6">
            {/* Pass global search to tab components */}
            <HealthCentreTab globalSearch={globalSearch} />
          </TabsContent>

          <TabsContent value="wellness-spot" className="mt-6">
            <WellnessSpotTab globalSearch={globalSearch} />
          </TabsContent>

          <TabsContent value="diet" className="mt-6">
            <DietTab globalSearch={globalSearch} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}

function ProfileModal({ user, onUpdate }: { user: UserProfile; onUpdate: (updates: Partial<UserProfile>) => void }) {
  const [activeProfileTab, setActiveProfileTab] = useState("personal")
  const [editMode, setEditMode] = useState(false)
  const [formData, setFormData] = useState(user)

  const handleSave = () => {
    onUpdate(formData)
    setEditMode(false)
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle className="flex items-center space-x-2">
          <User className="h-5 w-5" />
          <span>Profile & Settings</span>
        </DialogTitle>
        <DialogDescription>Manage your profile information and app preferences</DialogDescription>
      </DialogHeader>

      <Tabs value={activeProfileTab} onValueChange={setActiveProfileTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="personal">Personal</TabsTrigger>
          <TabsTrigger value="health">Health</TabsTrigger>
          <TabsTrigger value="goals">Goals</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="personal" className="space-y-6">
          <div className="flex items-center space-x-4">
            <Avatar className="h-20 w-20">
              <AvatarImage src={user.avatar || "/placeholder.svg"} />
              <AvatarFallback className="text-lg">
                {user.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <Button variant="outline" size="sm" className="flex items-center space-x-2 bg-transparent">
                <Camera className="h-4 w-4" />
                <span>Change Photo</span>
              </Button>
            </div>
            <Button
              variant={editMode ? "default" : "outline"}
              size="sm"
              onClick={() => (editMode ? handleSave() : setEditMode(true))}
            >
              {editMode ? "Save" : "Edit"}
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Full Name</Label>
              <Input
                value={editMode ? formData.name : user.name}
                onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                disabled={!editMode}
              />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input
                value={editMode ? formData.email : user.email}
                onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                disabled={!editMode}
              />
            </div>
            <div className="space-y-2">
              <Label>Phone</Label>
              <Input
                value={editMode ? formData.phone || "" : user.phone || ""}
                onChange={(e) => setFormData((prev) => ({ ...prev, phone: e.target.value }))}
                disabled={!editMode}
                placeholder="+977-XXXXXXXXX"
              />
            </div>
            <div className="space-y-2">
              <Label>Date of Birth</Label>
              <Input
                type="date"
                value={editMode ? formData.dateOfBirth || "" : user.dateOfBirth || ""}
                onChange={(e) => setFormData((prev) => ({ ...prev, dateOfBirth: e.target.value }))}
                disabled={!editMode}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Location</Label>
            <Input
              value={editMode ? formData.location || "" : user.location || ""}
              onChange={(e) => setFormData((prev) => ({ ...prev, location: e.target.value }))}
              disabled={!editMode}
              placeholder="City, Country"
            />
          </div>

          <div className="space-y-2">
            <Label>Bio</Label>
            <Textarea
              value={editMode ? formData.bio || "" : user.bio || ""}
              onChange={(e) => setFormData((prev) => ({ ...prev, bio: e.target.value }))}
              disabled={!editMode}
              placeholder="Tell us about yourself..."
              rows={3}
            />
          </div>
        </TabsContent>

        <TabsContent value="health" className="space-y-6">
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Height (cm)</Label>
              <Input
                type="number"
                value={editMode ? formData.height || "" : user.height || ""}
                onChange={(e) => setFormData((prev) => ({ ...prev, height: Number(e.target.value) }))}
                disabled={!editMode}
              />
            </div>
            <div className="space-y-2">
              <Label>Weight (kg)</Label>
              <Input
                type="number"
                value={editMode ? formData.weight || "" : user.weight || ""}
                onChange={(e) => setFormData((prev) => ({ ...prev, weight: Number(e.target.value) }))}
                disabled={!editMode}
              />
            </div>
            <div className="space-y-2">
              <Label>Blood Type</Label>
              <Select value={editMode ? formData.bloodType : user.bloodType} disabled={!editMode}>
                <SelectTrigger>
                  <SelectValue placeholder="Select blood type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="A+">A+</SelectItem>
                  <SelectItem value="A-">A-</SelectItem>
                  <SelectItem value="B+">B+</SelectItem>
                  <SelectItem value="B-">B-</SelectItem>
                  <SelectItem value="AB+">AB+</SelectItem>
                  <SelectItem value="AB-">AB-</SelectItem>
                  <SelectItem value="O+">O+</SelectItem>
                  <SelectItem value="O-">O-</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Emergency Contact</Label>
            <Input
              value={editMode ? formData.emergencyContact || "" : user.emergencyContact || ""}
              onChange={(e) => setFormData((prev) => ({ ...prev, emergencyContact: e.target.value }))}
              disabled={!editMode}
              placeholder="Name and phone number"
            />
          </div>

          <div className="space-y-4">
            <Label>Today's Health Stats</Label>
            <div className="grid grid-cols-2 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Steps</span>
                    <span className="font-bold">{user.healthStats.steps.toLocaleString()}</span>
                  </div>
                  <Progress value={84} className="mt-2" />
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Water</span>
                    <span className="font-bold">{user.healthStats.water}/8 glasses</span>
                  </div>
                  <Progress value={75} className="mt-2" />
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="goals" className="space-y-6">
          <div className="space-y-4">
            <Label>Health Goals</Label>
            <div className="flex flex-wrap gap-2">
              {["Lose Weight", "Build Muscle", "Improve Cardio", "Better Sleep", "Reduce Stress", "Quit Smoking"].map(
                (goal) => (
                  <Badge
                    key={goal}
                    variant={user.healthGoals?.includes(goal) ? "default" : "outline"}
                    className="cursor-pointer"
                  >
                    {goal}
                  </Badge>
                ),
              )}
            </div>
          </div>

          <div className="space-y-4">
            <Label>Current Progress</Label>
            <div className="space-y-3">
              {user.healthGoals?.map((goal, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="text-sm">{goal}</span>
                  <div className="flex items-center space-x-2">
                    <Progress value={Math.random() * 100} className="w-20" />
                    <span className="text-sm text-gray-500">{Math.floor(Math.random() * 100)}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="settings" className="space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label>Push Notifications</Label>
                <p className="text-sm text-gray-500">Receive health reminders and updates</p>
              </div>
              <Switch checked={user.preferences.notifications} />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label>Dark Mode</Label>
                <p className="text-sm text-gray-500">Switch to dark theme</p>
              </div>
              <Switch checked={user.preferences.darkMode} />
            </div>

            <div className="space-y-2">
              <Label>Language</Label>
              <Select value={user.preferences.language}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="ne">नेपाली</SelectItem>
                  <SelectItem value="hi">हिन्दी</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Units</Label>
              <Select value={user.preferences.units}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="metric">Metric (kg, cm)</SelectItem>
                  <SelectItem value="imperial">Imperial (lbs, ft)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </>
  )
}

function AuthScreen({
  onLogin,
  onSignup,
}: {
  onLogin: (email: string, password: string) => void
  onSignup: (name: string, email: string, password: string) => void
}) {
  const [isLogin, setIsLogin] = useState(true)
  const [formData, setFormData] = useState({ name: "", email: "", password: "" })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (isLogin) {
      onLogin(formData.email, formData.password)
    } else {
      onSignup(formData.name, formData.email, formData.password)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <Heart className="h-12 w-12 text-green-600" />
          </div>
          <CardTitle className="text-2xl">HealthMandu</CardTitle>
          <CardDescription>Your health and wellness companion for Kathmandu</CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required={!isLogin}
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
              />
            </div>

            <Button type="submit" className="w-full">
              {isLogin ? "Sign In" : "Sign Up"}
            </Button>
          </form>

          <div className="mt-4 text-center">
            <button
              type="button"
              onClick={() => setIsLogin(!isLogin)}
              className="text-sm text-green-600 hover:underline"
            >
              {isLogin ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function HealthCentreTab({ globalSearch }: { globalSearch: string }) {
  // Added comprehensive hospital data and filter states
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedSpecialty, setSelectedSpecialty] = useState("all")
  const [selectedRating, setSelectedRating] = useState("all")
  const [sortBy, setSortBy] = useState("distance")
  const [showFilters, setShowFilters] = useState(false)

  const hospitals = [
    {
      name: "Tribhuvan University Teaching Hospital",
      location: "Maharajgunj",
      rating: 4.5,
      distance: 2.3,
      specialty: "General",
      waitTime: "45 min",
      services: ["Emergency", "Surgery", "Cardiology", "Neurology"],
      phone: "+977-1-4412303",
    },
    {
      name: "Bir Hospital",
      location: "Mahaboudha",
      rating: 4.2,
      distance: 1.8,
      specialty: "General",
      waitTime: "30 min",
      services: ["Emergency", "General Medicine", "Orthopedics"],
      phone: "+977-1-4221119",
    },
    {
      name: "Patan Hospital",
      location: "Lagankhel",
      rating: 4.3,
      distance: 5.2,
      specialty: "General",
      waitTime: "60 min",
      services: ["Emergency", "Pediatrics", "Gynecology", "Surgery"],
      phone: "+977-1-5522266",
    },
    {
      name: "Nepal Medical College",
      location: "Jorpati",
      rating: 4.1,
      distance: 8.1,
      specialty: "Teaching",
      waitTime: "90 min",
      services: ["All Specialties", "Research", "Training"],
      phone: "+977-1-4911008",
    },
    {
      name: "Grande International Hospital",
      location: "Dhapasi",
      rating: 4.6,
      distance: 12.5,
      specialty: "Private",
      waitTime: "20 min",
      services: ["Cardiology", "Oncology", "Neurosurgery", "ICU"],
      phone: "+977-1-5159266",
    },
    {
      name: "Norvic International Hospital",
      location: "Thapathali",
      rating: 4.4,
      distance: 3.7,
      specialty: "Private",
      waitTime: "25 min",
      services: ["Emergency", "Cardiology", "Orthopedics", "Gastroenterology"],
      phone: "+977-1-4258554",
    },
  ]

  // Added filtering and sorting logic
  const filteredHospitals = useMemo(() => {
    const filtered = hospitals.filter((hospital) => {
      const matchesSearch =
        hospital.name.toLowerCase().includes((globalSearch || searchTerm).toLowerCase()) ||
        hospital.location.toLowerCase().includes((globalSearch || searchTerm).toLowerCase()) ||
        hospital.services.some((service) => service.toLowerCase().includes((globalSearch || searchTerm).toLowerCase()))

      const matchesSpecialty =
        selectedSpecialty === "all" || hospital.specialty.toLowerCase() === selectedSpecialty.toLowerCase()
      const matchesRating = selectedRating === "all" || hospital.rating >= Number.parseFloat(selectedRating)

      return matchesSearch && matchesSpecialty && matchesRating
    })

    // Sort results
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "distance":
          return a.distance - b.distance
        case "rating":
          return b.rating - a.rating
        case "name":
          return a.name.localeCompare(b.name)
        case "waitTime":
          return Number.parseInt(a.waitTime) - Number.parseInt(b.waitTime)
        default:
          return 0
      }
    })

    return filtered
  }, [hospitals, globalSearch, searchTerm, selectedSpecialty, selectedRating, sortBy])

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h3 className="text-xl font-semibold">Health Centers ({filteredHospitals.length})</h3>

        <div className="flex items-center space-x-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Search hospitals..."
              className="pl-10 w-64"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center space-x-2"
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span>Filters</span>
          </Button>
        </div>
      </div>

      {/* Added comprehensive filter panel */}
      {showFilters && (
        <Card className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label>Specialty</Label>
              <Select value={selectedSpecialty} onValueChange={setSelectedSpecialty}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Specialties</SelectItem>
                  <SelectItem value="general">General</SelectItem>
                  <SelectItem value="private">Private</SelectItem>
                  <SelectItem value="teaching">Teaching</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Minimum Rating</Label>
              <Select value={selectedRating} onValueChange={setSelectedRating}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Any Rating</SelectItem>
                  <SelectItem value="4.0">4.0+ Stars</SelectItem>
                  <SelectItem value="4.2">4.2+ Stars</SelectItem>
                  <SelectItem value="4.5">4.5+ Stars</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Sort By</Label>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="distance">Distance</SelectItem>
                  <SelectItem value="rating">Rating</SelectItem>
                  <SelectItem value="name">Name</SelectItem>
                  <SelectItem value="waitTime">Wait Time</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchTerm("")
                  setSelectedSpecialty("all")
                  setSelectedRating("all")
                  setSortBy("distance")
                }}
                className="w-full"
              >
                Clear Filters
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Enhanced hospital cards with more information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredHospitals.map((hospital, index) => (
          <Card key={index} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h4 className="font-semibold text-lg mb-1">{hospital.name}</h4>
                  <p className="text-gray-600 text-sm">{hospital.location}</p>
                </div>
                <div className="text-right">
                  <span className="text-sm text-gray-500">{hospital.distance} km</span>
                  <Badge variant="secondary" className="ml-2">
                    {hospital.specialty}
                  </Badge>
                </div>
              </div>

              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center">
                    <span className="text-yellow-500">★</span>
                    <span className="ml-1 text-sm font-medium">{hospital.rating}</span>
                  </div>
                  <div className="text-sm text-gray-500">Wait: {hospital.waitTime}</div>
                </div>
              </div>

              <div className="mb-3">
                <p className="text-xs text-gray-500 mb-1">Services:</p>
                <div className="flex flex-wrap gap-1">
                  {hospital.services.slice(0, 3).map((service, idx) => (
                    <Badge key={idx} variant="outline" className="text-xs">
                      {service}
                    </Badge>
                  ))}
                  {hospital.services.length > 3 && (
                    <Badge variant="outline" className="text-xs">
                      +{hospital.services.length - 3} more
                    </Badge>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <Button size="sm" variant="outline">
                  Call {hospital.phone.split("-").pop()}
                </Button>
                <Button size="sm">Book Appointment</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredHospitals.length === 0 && (
        <Card className="p-8 text-center">
          <p className="text-gray-500">No hospitals found matching your criteria.</p>
          <Button
            variant="outline"
            size="sm"
            className="mt-2 bg-transparent"
            onClick={() => {
              setSearchTerm("")
              setSelectedSpecialty("all")
              setSelectedRating("all")
            }}
          >
            Clear Filters
          </Button>
        </Card>
      )}
    </div>
  )
}

function WellnessSpotTab({ globalSearch }: { globalSearch: string }) {
  // Added comprehensive wellness spots data and filter states
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedType, setSelectedType] = useState("all")
  const [selectedRating, setSelectedRating] = useState("all")
  const [sortBy, setSortBy] = useState("rating")
  const [showFilters, setShowFilters] = useState(false)

  const spots = [
    {
      name: "Garden of Dreams",
      type: "Park",
      location: "Thamel",
      rating: 4.6,
      distance: 2.1,
      entryFee: "NPR 200",
      hours: "9:00 AM - 10:00 PM",
      activities: ["Walking", "Photography", "Relaxation", "Reading"],
    },
    {
      name: "Swayambhunath Stupa",
      type: "Spiritual",
      location: "Swayambhu",
      rating: 4.4,
      distance: 3.5,
      entryFee: "Free",
      hours: "5:00 AM - 9:00 PM",
      activities: ["Meditation", "Prayer", "Hiking", "Sunrise viewing"],
    },
    {
      name: "Ratna Park",
      type: "Park",
      location: "Ratna Park",
      rating: 4.0,
      distance: 1.2,
      entryFee: "Free",
      hours: "24 hours",
      activities: ["Walking", "Jogging", "People watching", "Events"],
    },
    {
      name: "Pashupatinath Temple",
      type: "Spiritual",
      location: "Pashupatinath",
      rating: 4.7,
      distance: 5.8,
      entryFee: "NPR 1000 (Foreigners)",
      hours: "4:00 AM - 12:00 PM, 5:00 PM - 9:00 PM",
      activities: ["Prayer", "Meditation", "Cultural experience", "River viewing"],
    },
    {
      name: "Shivapuri Nagarjun National Park",
      type: "Nature",
      location: "Shivapuri",
      rating: 4.5,
      distance: 15.2,
      entryFee: "NPR 100",
      hours: "6:00 AM - 6:00 PM",
      activities: ["Hiking", "Bird watching", "Nature photography", "Camping"],
    },
    {
      name: "Fitness First Gym",
      type: "Fitness",
      location: "Durbar Marg",
      rating: 4.3,
      distance: 2.8,
      entryFee: "NPR 5000/month",
      hours: "5:00 AM - 10:00 PM",
      activities: ["Weight training", "Cardio", "Group classes", "Personal training"],
    },
  ]

  // Added filtering and sorting logic for wellness spots
  const filteredSpots = useMemo(() => {
    const filtered = spots.filter((spot) => {
      const matchesSearch =
        spot.name.toLowerCase().includes((globalSearch || searchTerm).toLowerCase()) ||
        spot.location.toLowerCase().includes((globalSearch || searchTerm).toLowerCase()) ||
        spot.activities.some((activity) => activity.toLowerCase().includes((globalSearch || searchTerm).toLowerCase()))

      const matchesType = selectedType === "all" || spot.type.toLowerCase() === selectedType.toLowerCase()
      const matchesRating = selectedRating === "all" || spot.rating >= Number.parseFloat(selectedRating)

      return matchesSearch && matchesType && matchesRating
    })

    // Sort results
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "rating":
          return b.rating - a.rating
        case "distance":
          return a.distance - b.distance
        case "name":
          return a.name.localeCompare(b.name)
        default:
          return 0
      }
    })

    return filtered
  }, [spots, globalSearch, searchTerm, selectedType, selectedRating, sortBy])

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h3 className="text-xl font-semibold">Wellness Spots ({filteredSpots.length})</h3>

        <div className="flex items-center space-x-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Search wellness spots..."
              className="pl-10 w-64"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center space-x-2"
          >
            <Filter className="h-4 w-4" />
            <span>Filters</span>
          </Button>
        </div>
      </div>

      {/* Added filter panel for wellness spots */}
      {showFilters && (
        <Card className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label>Type</Label>
              <Select value={selectedType} onValueChange={setSelectedType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="park">Parks</SelectItem>
                  <SelectItem value="spiritual">Spiritual</SelectItem>
                  <SelectItem value="nature">Nature</SelectItem>
                  <SelectItem value="fitness">Fitness</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Minimum Rating</Label>
              <Select value={selectedRating} onValueChange={setSelectedRating}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Any Rating</SelectItem>
                  <SelectItem value="4.0">4.0+ Stars</SelectItem>
                  <SelectItem value="4.3">4.3+ Stars</SelectItem>
                  <SelectItem value="4.5">4.5+ Stars</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Sort By</Label>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="rating">Rating</SelectItem>
                  <SelectItem value="distance">Distance</SelectItem>
                  <SelectItem value="name">Name</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchTerm("")
                  setSelectedType("all")
                  setSelectedRating("all")
                  setSortBy("rating")
                }}
                className="w-full"
              >
                Clear Filters
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Enhanced wellness spot cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredSpots.map((spot, index) => (
          <Card key={index} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h4 className="font-semibold text-lg mb-1">{spot.name}</h4>
                  <p className="text-gray-600 text-sm">{spot.location}</p>
                </div>
                <div className="text-right">
                  <Badge
                    className={`mb-1 ${
                      spot.type === "Park"
                        ? "bg-green-100 text-green-800"
                        : spot.type === "Spiritual"
                          ? "bg-purple-100 text-purple-800"
                          : spot.type === "Nature"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-orange-100 text-orange-800"
                    }`}
                  >
                    {spot.type}
                  </Badge>
                  <p className="text-xs text-gray-500">{spot.distance} km</p>
                </div>
              </div>

              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center">
                    <span className="text-yellow-500">★</span>
                    <span className="ml-1 text-sm font-medium">{spot.rating}</span>
                  </div>
                  <div className="text-sm text-gray-500">{spot.entryFee}</div>
                </div>
              </div>

              <div className="mb-3">
                <p className="text-xs text-gray-500 mb-1">Hours: {spot.hours}</p>
                <p className="text-xs text-gray-500 mb-2">Activities:</p>
                <div className="flex flex-wrap gap-1">
                  {spot.activities.slice(0, 3).map((activity, idx) => (
                    <Badge key={idx} variant="outline" className="text-xs">
                      {activity}
                    </Badge>
                  ))}
                  {spot.activities.length > 3 && (
                    <Badge variant="outline" className="text-xs">
                      +{spot.activities.length - 3} more
                    </Badge>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <Button size="sm" variant="outline">
                  Get Directions
                </Button>
                <Button size="sm">Learn More</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredSpots.length === 0 && (
        <Card className="p-8 text-center">
          <p className="text-gray-500">No wellness spots found matching your criteria.</p>
          <Button
            variant="outline"
            size="sm"
            className="mt-2 bg-transparent"
            onClick={() => {
              setSearchTerm("")
              setSelectedType("all")
              setSelectedRating("all")
            }}
          >
            Clear Filters
          </Button>
        </Card>
      )}
    </div>
  )
}

function DietTab({ globalSearch }: { globalSearch: string }) {
  // Added comprehensive diet data and filter states
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedMealType, setSelectedMealType] = useState("all")
  const [selectedCalorieRange, setSelectedCalorieRange] = useState("all")
  const [selectedDietType, setSelectedDietType] = useState("all")
  const [showFilters, setShowFilters] = useState(false)

  const recommendations = [
    {
      meal: "Breakfast",
      food: "Dal Bhat with vegetables",
      calories: 450,
      time: "7:00 AM",
      dietType: "Vegetarian",
      protein: 15,
      carbs: 65,
      fat: 12,
      ingredients: ["Rice", "Lentils", "Mixed vegetables", "Ghee"],
    },
    {
      meal: "Lunch",
      food: "Momo with soup",
      calories: 380,
      time: "12:30 PM",
      dietType: "Non-Vegetarian",
      protein: 18,
      carbs: 45,
      fat: 15,
      ingredients: ["Chicken", "Flour", "Onions", "Spices"],
    },
    {
      meal: "Snack",
      food: "Mixed nuts and fruits",
      calories: 200,
      time: "4:00 PM",
      dietType: "Vegan",
      protein: 6,
      carbs: 25,
      fat: 12,
      ingredients: ["Almonds", "Walnuts", "Apple", "Banana"],
    },
    {
      meal: "Dinner",
      food: "Khichdi with yogurt",
      calories: 320,
      time: "7:30 PM",
      dietType: "Vegetarian",
      protein: 12,
      carbs: 55,
      fat: 8,
      ingredients: ["Rice", "Lentils", "Yogurt", "Turmeric"],
    },
    {
      meal: "Breakfast",
      food: "Oatmeal with berries",
      calories: 280,
      time: "7:00 AM",
      dietType: "Vegan",
      protein: 8,
      carbs: 45,
      fat: 6,
      ingredients: ["Oats", "Blueberries", "Almond milk", "Honey"],
    },
    {
      meal: "Lunch",
      food: "Grilled chicken salad",
      calories: 350,
      time: "12:30 PM",
      dietType: "Keto",
      protein: 35,
      carbs: 10,
      fat: 20,
      ingredients: ["Chicken breast", "Mixed greens", "Avocado", "Olive oil"],
    },
  ]

  // Added filtering logic for diet recommendations
  const filteredRecommendations = useMemo(() => {
    const filtered = recommendations.filter((item) => {
      const matchesSearch =
        item.food.toLowerCase().includes((globalSearch || searchTerm).toLowerCase()) ||
        item.meal.toLowerCase().includes((globalSearch || searchTerm).toLowerCase()) ||
        item.ingredients.some((ingredient) =>
          ingredient.toLowerCase().includes((globalSearch || searchTerm).toLowerCase()),
        )

      const matchesMealType = selectedMealType === "all" || item.meal.toLowerCase() === selectedMealType.toLowerCase()
      const matchesDietType =
        selectedDietType === "all" || item.dietType.toLowerCase() === selectedDietType.toLowerCase()

      let matchesCalories = true
      if (selectedCalorieRange !== "all") {
        const [min, max] = selectedCalorieRange.split("-").map(Number)
        matchesCalories = item.calories >= min && (max ? item.calories <= max : true)
      }

      return matchesSearch && matchesMealType && matchesDietType && matchesCalories
    })

    return filtered
  }, [recommendations, globalSearch, searchTerm, selectedMealType, selectedCalorieRange, selectedDietType])

  const totalCalories = filteredRecommendations.reduce((sum, item) => sum + item.calories, 0)

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h3 className="text-xl font-semibold">Diet Recommendations ({filteredRecommendations.length})</h3>

        <div className="flex items-center space-x-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Search meals..."
              className="pl-10 w-64"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center space-x-2"
          >
            <Filter className="h-4 w-4" />
            <span>Filters</span>
          </Button>
        </div>
      </div>

      {/* Added comprehensive filter panel for diet */}
      {showFilters && (
        <Card className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label>Meal Type</Label>
              <Select value={selectedMealType} onValueChange={setSelectedMealType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Meals</SelectItem>
                  <SelectItem value="breakfast">Breakfast</SelectItem>
                  <SelectItem value="lunch">Lunch</SelectItem>
                  <SelectItem value="dinner">Dinner</SelectItem>
                  <SelectItem value="snack">Snack</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Diet Type</Label>
              <Select value={selectedDietType} onValueChange={setSelectedDietType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Diets</SelectItem>
                  <SelectItem value="vegetarian">Vegetarian</SelectItem>
                  <SelectItem value="vegan">Vegan</SelectItem>
                  <SelectItem value="non-vegetarian">Non-Vegetarian</SelectItem>
                  <SelectItem value="keto">Keto</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Calories</Label>
              <Select value={selectedCalorieRange} onValueChange={setSelectedCalorieRange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Any Calories</SelectItem>
                  <SelectItem value="0-250">Under 250</SelectItem>
                  <SelectItem value="250-400">250-400</SelectItem>
                  <SelectItem value="400-600">400-600</SelectItem>
                  <SelectItem value="600">Over 600</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchTerm("")
                  setSelectedMealType("all")
                  setSelectedCalorieRange("all")
                  setSelectedDietType("all")
                }}
                className="w-full"
              >
                Clear Filters
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Enhanced meal cards with detailed nutrition info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredRecommendations.map((item, index) => (
          <Card key={index} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h4 className="font-semibold text-lg mb-1">{item.meal}</h4>
                  <p className="text-gray-600">{item.food}</p>
                </div>
                <div className="text-right">
                  <span className="text-sm text-gray-500">{item.time}</span>
                  <Badge variant="secondary" className="ml-2">
                    {item.dietType}
                  </Badge>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 mb-3 text-sm">
                <div className="text-center p-2 bg-green-50 rounded">
                  <p className="font-medium text-green-600">{item.calories}</p>
                  <p className="text-xs text-gray-500">Calories</p>
                </div>
                <div className="text-center p-2 bg-blue-50 rounded">
                  <p className="font-medium text-blue-600">{item.protein}g</p>
                  <p className="text-xs text-gray-500">Protein</p>
                </div>
                <div className="text-center p-2 bg-orange-50 rounded">
                  <p className="font-medium text-orange-600">{item.carbs}g</p>
                  <p className="text-xs text-gray-500">Carbs</p>
                </div>
              </div>

              <div className="mb-3">
                <p className="text-xs text-gray-500 mb-1">Ingredients:</p>
                <div className="flex flex-wrap gap-1">
                  {item.ingredients.map((ingredient, idx) => (
                    <Badge key={idx} variant="outline" className="text-xs">
                      {ingredient}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-green-600 font-medium">Fat: {item.fat}g</span>
                <Button size="sm" variant="outline">
                  View Recipe
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Enhanced daily progress with filtered data */}
      <Card className="bg-green-50">
        <CardContent className="p-6">
          <h4 className="font-semibold text-lg mb-4">Filtered Selection Summary</h4>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">{totalCalories}</p>
              <p className="text-sm text-gray-600">Total Calories</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">
                {filteredRecommendations.reduce((sum, item) => sum + item.protein, 0)}g
              </p>
              <p className="text-sm text-gray-600">Total Protein</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-orange-600">
                {filteredRecommendations.reduce((sum, item) => sum + item.carbs, 0)}g
              </p>
              <p className="text-sm text-gray-600">Total Carbs</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-purple-600">
                {filteredRecommendations.reduce((sum, item) => sum + item.fat, 0)}g
              </p>
              <p className="text-sm text-gray-600">Total Fat</p>
            </div>
          </div>
          <div className="mt-4">
            <div className="flex justify-between text-sm mb-1">
              <span>Daily Goal Progress</span>
              <span>{Math.min(100, Math.round((totalCalories / 1800) * 100))}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-green-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${Math.min(100, (totalCalories / 1800) * 100)}%` }}
              ></div>
            </div>
          </div>
        </CardContent>
      </Card>

      {filteredRecommendations.length === 0 && (
        <Card className="p-8 text-center">
          <p className="text-gray-500">No meals found matching your criteria.</p>
          <Button
            variant="outline"
            size="sm"
            className="mt-2 bg-transparent"
            onClick={() => {
              setSearchTerm("")
              setSelectedMealType("all")
        -      setSelectedCalorieRange("all")
              setSelectedDietType("all")
            }}
          >
            Clear Filters
          </Button>
        </Card>
      )}
    </div>
  )
}
