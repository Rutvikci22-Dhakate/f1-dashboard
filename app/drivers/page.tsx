"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { User, Calendar } from "lucide-react"
import { Navigation } from "@/components/navigation"
import { PageTransition } from "@/components/page-transition"
import Link from "next/link"

interface Driver {
  driverId: string
  permanentNumber?: string
  code: string
  givenName: string
  familyName: string
  dateOfBirth: string
  nationality: string
}

interface DriversResponse {
  MRData: {
    DriverTable: {
      Drivers: Driver[]
    }
  }
}

export default function DriversPage() {
  const [drivers, setDrivers] = useState<Driver[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchDrivers = async () => {
      try {
        const response = await fetch("http://localhost:3001/api/drivers")
        if (!response.ok) {
          throw new Error("Failed to fetch driver data")
        }
        const data: DriversResponse = await response.json()
        setDrivers(data.MRData.DriverTable.Drivers)
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred")
      } finally {
        setLoading(false)
      }
    }

    fetchDrivers()
  }, [])

  const getCountryFlag = (nationality: string) => {
    const flagMap: { [key: string]: string } = {
      Dutch: "🇳🇱",
      British: "🇬🇧",
      Monégasque: "🇲🇨",
      Spanish: "🇪🇸",
      Mexican: "🇲🇽",
      Australian: "🇦🇺",
      Canadian: "🇨🇦",
      German: "🇩🇪",
      French: "🇫🇷",
      Finnish: "🇫🇮",
      Danish: "🇩🇰",
      Thai: "🇹🇭",
      Japanese: "🇯🇵",
      Chinese: "🇨🇳",
      American: "🇺🇸",
      Italian: "🇮🇹",
      Austrian: "🇦🇹",
      Swiss: "🇨🇭",
      Belgian: "🇧🇪",
      Brazilian: "🇧🇷",
    }
    return flagMap[nationality] || "🏁"
  }

  const getAge = (dateOfBirth: string) => {
    const today = new Date()
    const birthDate = new Date(dateOfBirth)
    let age = today.getFullYear() - birthDate.getFullYear()
    const monthDiff = today.getMonth() - birthDate.getMonth()
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--
    }
    return age
  }

  const getTeamColor = (driverId: string) => {
    const teamColors: { [key: string]: string } = {
      max_verstappen: "bg-blue-600",
      perez: "bg-blue-600",
      leclerc: "bg-red-600",
      sainz: "bg-red-600",
      hamilton: "bg-cyan-500",
      russell: "bg-cyan-500",
      norris: "bg-orange-500",
      piastri: "bg-orange-500",
      alonso: "bg-green-600",
      stroll: "bg-green-600",
      gasly: "bg-blue-400",
      ocon: "bg-blue-400",
      albon: "bg-blue-800",
      sargeant: "bg-blue-800",
      hulkenberg: "bg-gray-600",
      magnussen: "bg-gray-600",
      tsunoda: "bg-indigo-600",
      ricciardo: "bg-indigo-600",
      bottas: "bg-green-800",
      zhou: "bg-green-800",
    }
    return teamColors[driverId] || "bg-gray-500"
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
              2024 F1 Drivers
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Meet the elite drivers competing in the 2024 Formula 1 World Championship
            </p>
          </motion.div>

          {/* Loading State */}
          {loading && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <Card key={i} className="overflow-hidden">
                  <CardHeader className="text-center pb-2">
                    <Skeleton className="h-16 w-16 rounded-full mx-auto mb-3" />
                    <Skeleton className="h-6 w-3/4 mx-auto" />
                    <Skeleton className="h-4 w-1/2 mx-auto" />
                  </CardHeader>
                  <CardContent>
                    <Skeleton className="h-4 w-full mb-2" />
                    <Skeleton className="h-4 w-2/3 mx-auto" />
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
                <h3 className="text-lg font-semibold text-destructive mb-2">Error Loading Drivers</h3>
                <p className="text-muted-foreground">{error}</p>
              </div>
            </motion.div>
          )}

          {/* Driver Cards */}
          {!loading && !error && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
            >
              {drivers.map((driver, index) => (
                <motion.div
                  key={driver.driverId}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.05 }}
                  whileHover={{
                    y: -8,
                    transition: { duration: 0.2 },
                  }}
                  className="group"
                >
                  <Link href={`/drivers/${driver.driverId}`}>
                    <Card className="overflow-hidden transition-all duration-300 hover:shadow-2xl hover:shadow-red-500/20 border-2 hover:border-red-500/50 cursor-pointer h-full">
                      <CardHeader className="text-center pb-2">
                        {/* Driver Number Badge */}
                        <div className="relative mb-3">
                          <div
                            className={`w-16 h-16 rounded-full mx-auto flex items-center justify-center text-white font-bold text-xl ${getTeamColor(driver.driverId)} group-hover:scale-110 transition-transform duration-300`}
                          >
                            {driver.permanentNumber || driver.code}
                          </div>
                          <div className="absolute -top-1 -right-1 text-2xl">{getCountryFlag(driver.nationality)}</div>
                        </div>

                        {/* Driver Name */}
                        <h3 className="text-lg font-bold group-hover:text-red-500 transition-colors">
                          {driver.givenName} {driver.familyName}
                        </h3>
                        <p className="text-sm text-muted-foreground uppercase tracking-wide">{driver.code}</p>
                      </CardHeader>

                      <CardContent className="space-y-3 text-center">
                        <div className="flex items-center justify-center text-muted-foreground">
                          <User className="h-4 w-4 mr-2 text-red-500" />
                          <span className="text-sm">{driver.nationality}</span>
                        </div>

                        <div className="flex items-center justify-center text-muted-foreground">
                          <Calendar className="h-4 w-4 mr-2 text-red-500" />
                          <span className="text-sm">Age {getAge(driver.dateOfBirth)}</span>
                        </div>

                        {driver.permanentNumber && (
                          <Badge
                            variant="outline"
                            className="border-red-500/50 text-red-500 group-hover:bg-red-500 group-hover:text-white transition-colors"
                          >
                            #{driver.permanentNumber}
                          </Badge>
                        )}
                      </CardContent>
                    </Card>
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </div>
    </PageTransition>
  )
}
