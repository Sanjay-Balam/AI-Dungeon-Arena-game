'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Sword, Users, Bot, Sparkles, ArrowRight, Play, BookOpen } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'

export default function HomePage() {
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    setIsLoaded(true)
  }, [])

  const features = [
    {
      icon: <Bot className="w-8 h-8" />,
      title: "AI-Powered NPCs",
      description: "Interact with intelligent NPCs that remember your actions and adapt their behavior"
    },
    {
      icon: <Users className="w-8 h-8" />,
      title: "Real-Time Multiplayer",
      description: "Team up with friends in shared adventures that unfold in real-time"
    },
    {
      icon: <Sword className="w-8 h-8" />,
      title: "Dynamic Combat",
      description: "Engage in strategic turn-based combat with real-time elements"
    },
    {
      icon: <Sparkles className="w-8 h-8" />,
      title: "Infinite Worlds",
      description: "Explore procedurally generated dungeons with endless possibilities"
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="container mx-auto px-4 py-6">
        <nav className="flex items-center justify-between">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: isLoaded ? 1 : 0, x: isLoaded ? 0 : -20 }}
            className="flex items-center space-x-2"
          >
            <div className="w-10 h-10 bg-gradient-to-br from-game-primary to-game-secondary rounded-lg flex items-center justify-center">
              <Sword className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold gradient-text">AI Dungeon Arena</h1>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: isLoaded ? 1 : 0, x: isLoaded ? 0 : 20 }}
            className="flex items-center space-x-4"
          >
            <Link href="/auth/login">
              <Button variant="ghost" className="text-slate-300 hover:text-white">
                Login
              </Button>
            </Link>
            <Link href="/auth/register">
              <Button className="bg-game-primary hover:bg-game-primary/90">
                Get Started
              </Button>
            </Link>
          </motion.div>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="text-center max-w-4xl mx-auto">
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: isLoaded ? 1 : 0, y: isLoaded ? 0 : 30 }}
            transition={{ delay: 0.2 }}
            className="text-5xl md:text-7xl font-bold mb-6 leading-tight"
          >
            Epic Adventures
            <span className="gradient-text block">Powered by AI</span>
          </motion.h2>
          
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: isLoaded ? 1 : 0, y: isLoaded ? 0 : 30 }}
            transition={{ delay: 0.4 }}
            className="text-xl md:text-2xl text-slate-300 mb-8 leading-relaxed"
          >
            Join friends in real-time multiplayer dungeons where AI creates infinite stories,
            intelligent NPCs remember your choices, and every adventure is unique.
          </motion.p>
          
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: isLoaded ? 1 : 0, y: isLoaded ? 0 : 30 }}
            transition={{ delay: 0.6 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link href="/auth/register">
              <Button 
                size="lg" 
                className="bg-game-primary hover:bg-game-primary/90 text-lg px-8 py-4 group"
              >
                <Play className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
                Start Playing
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            
            <Button 
              variant="outline" 
              size="lg"
              className="text-lg px-8 py-4 border-slate-600 hover:border-game-primary hover:bg-game-primary/10"
            >
              <BookOpen className="w-5 h-5 mr-2" />
              Learn More
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="container mx-auto px-4 py-20">
        <motion.h3
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: isLoaded ? 1 : 0, y: isLoaded ? 0 : 30 }}
          transition={{ delay: 0.8 }}
          className="text-3xl md:text-4xl font-bold text-center mb-4"
        >
          Revolutionary Gaming Experience
        </motion.h3>
        
        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: isLoaded ? 1 : 0, y: isLoaded ? 0 : 30 }}
          transition={{ delay: 1.0 }}
          className="text-slate-400 text-center mb-16 max-w-2xl mx-auto"
        >
          Experience the next generation of multiplayer RPGs with AI that creates, adapts, and remembers.
        </motion.p>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: isLoaded ? 1 : 0, y: isLoaded ? 0 : 50 }}
              transition={{ delay: 1.2 + index * 0.1 }}
            >
              <Card className="game-card p-6 h-full bg-slate-800/50 border-slate-700 hover:border-game-primary/50">
                <div className="text-game-primary mb-4">
                  {feature.icon}
                </div>
                <h4 className="text-xl font-semibold mb-2">{feature.title}</h4>
                <p className="text-slate-400 leading-relaxed">{feature.description}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: isLoaded ? 1 : 0, scale: isLoaded ? 1 : 0.95 }}
          transition={{ delay: 1.8 }}
          className="bg-gradient-to-r from-game-primary/20 to-game-secondary/20 rounded-2xl p-12 text-center border border-game-primary/30"
        >
          <h3 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Begin Your Quest?
          </h3>
          <p className="text-slate-300 text-lg mb-8 max-w-2xl mx-auto">
            Join thousands of adventurers in AI-powered worlds where every choice matters
            and every story is yours to create.
          </p>
          <Link href="/auth/register">
            <Button 
              size="lg" 
              className="bg-white text-slate-900 hover:bg-slate-100 text-lg px-12 py-4 font-semibold"
            >
              Create Your Character
            </Button>
          </Link>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="container mx-auto px-4 py-8 border-t border-slate-800">
        <div className="text-center text-slate-500">
          <p>&copy; 2024 AI Dungeon Arena. Powered by advanced AI and imagination.</p>
        </div>
      </footer>
    </div>
  )
}