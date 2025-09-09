"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { MapPin, Calendar, Clock } from "lucide-react"
import { Navigation } from "@/components/navigation"
import { PageTransition } from "@/components/page-transition"

interface Race {
  raceName: string
  Circuit: {
    circuitName: string
    Location: {
      locality: string
      country: string
    }
  }
  date: string
  time?: string
  round: string
}

interface RaceScheduleResponse {
  MRData: {
    RaceTable: {
      Races: Race[]
    }
  }
}

export default function SchedulePage() {
  const [races, setRaces] = useState<Race[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchRaces = async () => {
      try {
        const response = await fetch("http://localhost:4000/api/schedule")
        if (!response.ok) {
          throw new Error("Failed to fetch race data")
        }
        const data: RaceScheduleResponse = await response.json()
        setRaces(data.MRData.RaceTable.Races)
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred")
      } finally {
        setLoading(false)
      }
    }

    fetchRaces()
  }, [])

  const formatDate = (dateString: string, timeString?: string) => {
    const date = new Date(dateString + (timeString ? `T${timeString}` : ""))
    return {
      date: date.toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
      time: timeString
        ? date.toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
            timeZoneName: "short",
          })
        : "TBA",
    }
  }

  const getCountryFlag = (country: string) => {
    const flagMap: { [key: string]: string } = {
      Australia: "🇦🇺",
      "Saudi Arabia": "🇸🇦",
      Bahrain: "🇧🇭",
      Japan: "🇯🇵",
      China: "🇨🇳",
      USA: "🇺🇸",
      Italy: "🇮🇹",
      Monaco: "🇲🇨",
      Canada: "🇨🇦",
      Spain: "🇪🇸",
      Austria: "🇦🇹",
      UK: "🇬🇧",
      Hungary: "🇭🇺",
      Belgium: "🇧🇪",
      Netherlands: "🇳🇱",
      Singapore: "🇸🇬",
      Azerbaijan: "🇦🇿",
      Qatar: "🇶🇦",
      Mexico: "🇲🇽",
      Brazil: "🇧🇷",
      UAE: "🇦🇪",
      "Las Vegas": "🇺🇸",
    }
    return flagMap[country] || "🏁"
  }

  return (
    <PageTransition>
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-red-950/20 dark:to-red-950/10">
        <Navigation />

        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-foreground via-red-500 to-foreground bg-clip-text text-transparent">
              2024 Race Schedule
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Follow the complete Formula 1 calendar with race dates, circuits, and locations
            </p>
          </motion.div>

          {/* Loading State */}
          {loading && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <Card key={i} className="overflow-hidden">
                  <CardHeader>
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                  </CardHeader>
                  <CardContent>
                    <Skeleton className="h-4 w-full mb-2" />
                    <Skeleton className="h-4 w-2/3" />
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Error State */}
          {error && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-12"
            >
              <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-6 max-w-md mx-auto">
                <h3 className="text-lg font-semibold text-destructive mb-2">Error Loading Races</h3>
                <p className="text-muted-foreground">{error}</p>
              </div>
            </motion.div>
          )}

          {/* Race Cards */}
          {!loading && !error && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {races.map((race, index) => {
                const { date, time } = formatDate(race.date, race.time)
                const isPast = new Date(race.date) < new Date()

                return (
                  <motion.div
                    key={race.round}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    whileHover={{
                      y: -8,
                      transition: { duration: 0.2 },
                    }}
                    className="group"
                  >
                    <Card
                      className={`overflow-hidden transition-all duration-300 hover:shadow-2xl hover:shadow-red-500/20 border-2 hover:border-red-500/50 ${isPast ? "opacity-75" : ""}`}
                    >
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <Badge
                            variant={isPast ? "secondary" : "default"}
                            className={`mb-2 ${!isPast ? "bg-red-500 hover:bg-red-600" : ""}`}
                          >
                            Round {race.round}
                          </Badge>
                          <span className="text-2xl">{getCountryFlag(race.Circuit.Location.country)}</span>
                        </div>
                        <CardTitle className="text-xl group-hover:text-red-500 transition-colors">
                          {race.raceName}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="flex items-center text-muted-foreground">
                          <MapPin className="h-4 w-4 mr-2 text-red-500" />
                          <div>
                            <div className="font-medium">{race.Circuit.circuitName}</div>
                            <div className="text-sm">
                              {race.Circuit.Location.locality}, {race.Circuit.Location.country}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center text-muted-foreground">
                          <Calendar className="h-4 w-4 mr-2 text-red-500" />
                          <span className="text-sm">{date}</span>
                        </div>

                        <div className="flex items-center text-muted-foreground">
                          <Clock className="h-4 w-4 mr-2 text-red-500" />
                          <span className="text-sm">{time}</span>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                )
              })}
            </motion.div>
          )}
        </div>
      </div>
    </PageTransition>
  )
}
