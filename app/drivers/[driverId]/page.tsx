"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Trophy, Target, Award, TrendingUp } from "lucide-react"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts"
import { Navigation } from "@/components/navigation"
import { PageTransition } from "@/components/page-transition"
import Link from "next/link"
import { useParams } from "next/navigation"

interface Driver {
  driverId: string
  permanentNumber?: string
  code: string
  givenName: string
  familyName: string
  dateOfBirth: string
  nationality: string
}

interface Result {
  position: string
  positionText: string
  points: string
  Race: {
    raceName: string
    round: string
    date: string
  }
  Constructor: {
    name: string
    constructorId: string
  }
}

interface DriverResponse {
  MRData: {
    DriverTable: {
      Drivers: Driver[]
    }
  }
}

interface ResultsResponse {
  MRData: {
    RaceTable: {
      Races: Array<{
        Results: Result[]
      }>
    }
  }
}

export default function DriverDashboard() {
  const params = useParams()
  const driverId = params.driverId as string

  const [driver, setDriver] = useState<Driver | null>(null)
  const [results, setResults] = useState<Result[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchDriverData = async () => {
      try {
        // Fetch driver info
        const driverResponse = await fetch(`http://localhost:3001/api/drivers/${driverId}`)
        if (!driverResponse.ok) throw new Error("Failed to fetch driver data")
        const driverData: DriverResponse = await driverResponse.json()

        if (driverData.MRData.DriverTable.Drivers.length === 0) {
          throw new Error("Driver not found")
        }

        setDriver(driverData.MRData.DriverTable.Drivers[0])

        // Fetch driver results
        const resultsResponse = await fetch(`http://localhost:3001/api/drivers/${driverId}/results`)
        if (!resultsResponse.ok) throw new Error("Failed to fetch results data")
        const resultsData: ResultsResponse = await resultsResponse.json()

        const allResults = resultsData.MRData.RaceTable.Races.flatMap((race) => race.Results)
        setResults(allResults)
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred")
      } finally {
        setLoading(false)
      }
    }

    if (driverId) {
      fetchDriverData()
    }
  }, [driverId])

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
    }
    return teamColors[driverId] || "bg-gray-500"
  }

  const calculateStats = () => {
    const wins = results.filter((r) => r.position === "1").length
    const podiums = results.filter((r) => Number.parseInt(r.position) <= 3 && r.position !== "\\N").length
    const totalPoints = results.reduce((sum, r) => sum + Number.parseFloat(r.points || "0"), 0)
    const avgPosition =
      results.length > 0
        ? results.filter((r) => r.position !== "\\N").reduce((sum, r) => sum + Number.parseInt(r.position), 0) /
          results.filter((r) => r.position !== "\\N").length
        : 0

    return { wins, podiums, totalPoints, avgPosition: avgPosition.toFixed(1) }
  }

  const getChartData = () => {
    return results
      .map((result, index) => ({
        race: `R${result.Race.round}`,
        position: result.position === "\\N" ? null : Number.parseInt(result.position),
        points: Number.parseFloat(result.points || "0"),
        raceName: result.Race.raceName,
      }))
      .slice(0, 10) // Show last 10 races
  }

  const stats = calculateStats()
  const chartData = getChartData()

  if (loading) {
    return (
      <PageTransition>
        <div className="min-h-screen bg-gradient-to-br from-background via-background to-red-950/20 dark:to-red-950/10">
          <Navigation />
          <div className="container mx-auto px-4 py-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-1">
                <Skeleton className="h-64 w-full" />
              </div>
              <div className="lg:col-span-2">
                <Skeleton className="h-64 w-full" />
              </div>
            </div>
          </div>
        </div>
      </PageTransition>
    )
  }

  if (error || !driver) {
    return (
      <PageTransition>
        <div className="min-h-screen bg-gradient-to-br from-background via-background to-red-950/20 dark:to-red-950/10 flex items-center justify-center">
          <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-6 max-w-md mx-auto">
            <h3 className="text-lg font-semibold text-destructive mb-2">Error</h3>
            <p className="text-muted-foreground">{error || "Driver not found"}</p>
            <Button asChild className="mt-4">
              <Link href="/drivers">Back to Drivers</Link>
            </Button>
          </div>
        </div>
      </PageTransition>
    )
  }

  return (
    <PageTransition>
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-red-950/20 dark:to-red-950/10">
        <Navigation />

        <div className="container mx-auto px-4 py-8">
          <div className="mb-6">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/drivers" className="flex items-center text-muted-foreground hover:text-foreground">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Drivers
              </Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Driver Profile */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-1"
            >
              <Card className="overflow-hidden border-2 border-red-500/20">
                <CardHeader className="text-center bg-gradient-to-br from-red-500/10 to-transparent">
                  <div className="relative mb-4">
                    <div
                      className={`w-24 h-24 rounded-full mx-auto flex items-center justify-center text-white font-bold text-2xl ${getTeamColor(driver.driverId)}`}
                    >
                      {driver.permanentNumber || driver.code}
                    </div>
                    <div className="absolute -top-2 -right-2 text-3xl">{getCountryFlag(driver.nationality)}</div>
                  </div>
                  <CardTitle className="text-2xl mb-2">
                    {driver.givenName} {driver.familyName}
                  </CardTitle>
                  <Badge variant="outline" className="border-red-500 text-red-500">
                    {driver.code}
                  </Badge>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center">
                    <p className="text-muted-foreground">Nationality</p>
                    <p className="font-semibold">{driver.nationality}</p>
                  </div>
                  {results.length > 0 && (
                    <div className="text-center">
                      <p className="text-muted-foreground">Current Team</p>
                      <p className="font-semibold">{results[0]?.Constructor.name}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            {/* Stats and Charts */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="lg:col-span-2 space-y-6"
            >
              {/* Stats Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.3 }}
                >
                  <Card className="text-center hover:shadow-lg transition-shadow">
                    <CardContent className="pt-6">
                      <Trophy className="h-8 w-8 text-yellow-500 mx-auto mb-2" />
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 1, delay: 0.5 }}
                        className="text-2xl font-bold text-yellow-500"
                      >
                        {stats.wins}
                      </motion.div>
                      <p className="text-sm text-muted-foreground">Wins</p>
                    </CardContent>
                  </Card>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.4 }}
                >
                  <Card className="text-center hover:shadow-lg transition-shadow">
                    <CardContent className="pt-6">
                      <Award className="h-8 w-8 text-orange-500 mx-auto mb-2" />
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 1, delay: 0.6 }}
                        className="text-2xl font-bold text-orange-500"
                      >
                        {stats.podiums}
                      </motion.div>
                      <p className="text-sm text-muted-foreground">Podiums</p>
                    </CardContent>
                  </Card>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.5 }}
                >
                  <Card className="text-center hover:shadow-lg transition-shadow">
                    <CardContent className="pt-6">
                      <Target className="h-8 w-8 text-red-500 mx-auto mb-2" />
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 1, delay: 0.7 }}
                        className="text-2xl font-bold text-red-500"
                      >
                        {stats.totalPoints}
                      </motion.div>
                      <p className="text-sm text-muted-foreground">Points</p>
                    </CardContent>
                  </Card>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.6 }}
                >
                  <Card className="text-center hover:shadow-lg transition-shadow">
                    <CardContent className="pt-6">
                      <TrendingUp className="h-8 w-8 text-blue-500 mx-auto mb-2" />
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 1, delay: 0.8 }}
                        className="text-2xl font-bold text-blue-500"
                      >
                        {stats.avgPosition}
                      </motion.div>
                      <p className="text-sm text-muted-foreground">Avg Pos</p>
                    </CardContent>
                  </Card>
                </motion.div>
              </div>

              {/* Performance Chart */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.7 }}
              >
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <TrendingUp className="h-5 w-5 mr-2 text-red-500" />
                      Race Performance
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                        <XAxis dataKey="race" />
                        <YAxis domain={[1, 20]} reversed />
                        <Tooltip
                          content={({ active, payload, label }) => {
                            if (active && payload && payload.length) {
                              const data = payload[0].payload
                              return (
                                <div className="bg-card border border-border rounded-lg p-3 shadow-lg">
                                  <p className="font-semibold">{data.raceName}</p>
                                  <p className="text-red-500">Position: {data.position || "DNF"}</p>
                                  <p className="text-blue-500">Points: {data.points}</p>
                                </div>
                              )
                            }
                            return null
                          }}
                        />
                        <Line
                          type="monotone"
                          dataKey="position"
                          stroke="#ef4444"
                          strokeWidth={3}
                          dot={{ fill: "#ef4444", strokeWidth: 2, r: 4 }}
                          connectNulls={false}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Points Chart */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.8 }}
              >
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Target className="h-5 w-5 mr-2 text-red-500" />
                      Points Per Race
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={200}>
                      <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                        <XAxis dataKey="race" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="points" fill="#ef4444" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>
    </PageTransition>
  )
}
