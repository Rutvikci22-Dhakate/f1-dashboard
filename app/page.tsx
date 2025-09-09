"use client"

import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { ChevronRight, Users, Calendar } from "lucide-react"
import { Navigation } from "@/components/navigation"
import { PageTransition } from "@/components/page-transition"
import Link from "next/link"

export default function HomePage() {
  return (
    <PageTransition>
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-red-950/20 dark:to-red-950/10">
        <Navigation variant="fixed" />

        {/* Hero Section */}
        <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute inset-0 bg-[url('/formula-1-racing-track-pattern-checkered-flag-back.jpg')] bg-cover bg-center" />
          </div>

          {/* Animated Racing Car */}
          <motion.div
            initial={{ x: "-100vw", opacity: 0 }}
            animate={{ x: "100vw", opacity: [0, 1, 1, 0] }}
            transition={{
              duration: 3,
              delay: 1,
              ease: "easeInOut",
            }}
            className="absolute top-1/3 z-10"
          >
            <div className="w-16 h-8 bg-red-500 rounded-lg relative">
              <div className="absolute -top-2 left-2 w-12 h-6 bg-red-600 rounded-t-lg" />
              <div className="absolute -bottom-1 left-1 w-3 h-3 bg-gray-800 rounded-full" />
              <div className="absolute -bottom-1 right-1 w-3 h-3 bg-gray-800 rounded-full" />
            </div>
          </motion.div>

          <div className="container mx-auto px-4 text-center z-20 relative">
            <motion.h1
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-foreground via-red-500 to-foreground bg-clip-text text-transparent"
            >
              Formula 1 Dashboard
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.8 }}
              className="text-xl md:text-2xl text-muted-foreground mb-12 max-w-2xl mx-auto"
            >
              Live Schedules, Drivers, Stats
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 1.1 }}
              className="flex flex-col sm:flex-row gap-4 justify-center items-center"
            >
              <Button asChild size="lg" className="bg-red-500 hover:bg-red-600 text-white px-8 py-6 text-lg group">
                <Link href="/schedule" className="flex items-center">
                  <Calendar className="mr-2 h-5 w-5" />
                  View Race Schedule
                  <ChevronRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>

              <Button
                asChild
                variant="outline"
                size="lg"
                className="border-red-500 text-red-500 hover:bg-red-500 hover:text-white px-8 py-6 text-lg group bg-transparent"
              >
                <Link href="/drivers" className="flex items-center">
                  <Users className="mr-2 h-5 w-5" />
                  Explore Drivers
                  <ChevronRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
            </motion.div>
          </div>

          {/* Stats Cards */}
          <motion.div
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.4 }}
            className="absolute bottom-8 left-1/2 transform -translate-x-1/2 w-full max-w-4xl px-4"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-card/80 backdrop-blur-sm border border-border rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-red-500">24</div>
                <div className="text-sm text-muted-foreground">Races This Season</div>
              </div>
              <div className="bg-card/80 backdrop-blur-sm border border-border rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-red-500">20</div>
                <div className="text-sm text-muted-foreground">Drivers</div>
              </div>
              <div className="bg-card/80 backdrop-blur-sm border border-border rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-red-500">10</div>
                <div className="text-sm text-muted-foreground">Teams</div>
              </div>
            </div>
          </motion.div>
        </section>
      </div>
    </PageTransition>
  )
}
