'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { 
  Users, 
  Plus, 
  Search, 
  Filter, 
  Sword, 
  Crown, 
  Clock,
  MapPin,
  Settings,
  LogOut,
  Package
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { useAuth } from '@/hooks/useAuth'
import { useGame } from '@/lib/providers/GameProvider'
import { formatPlayerClass } from '@/lib/utils'

interface GameRoom {
  id: string
  name: string
  description: string
  currentPlayers: number
  maxPlayers: number
  difficulty: 'easy' | 'medium' | 'hard' | 'nightmare'
  isPrivate: boolean
  status: 'lobby' | 'active' | 'completed'
  createdAt: string
}

export default function DashboardPage() {
  const { user, logout, isLoading: authLoading } = useAuth()
  const { joinRoom, state: gameState } = useGame()
  const [rooms, setRooms] = useState<GameRoom[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'available' | 'active'>('available')

  useEffect(() => {
    if (!authLoading && !user) {
      window.location.href = '/auth/login'
      return
    }

    // Mock rooms data for now - in real app this would come from API
    setTimeout(() => {
      const mockRooms: GameRoom[] = [
        {
          id: '1',
          name: 'The Dragon\'s Lair',
          description: 'Face the ancient dragon in its mountain fortress',
          currentPlayers: 2,
          maxPlayers: 4,
          difficulty: 'hard',
          isPrivate: false,
          status: 'lobby',
          createdAt: new Date().toISOString(),
        },
        {
          id: '2', 
          name: 'Goblin Caves',
          description: 'Clear out the goblin infestation',
          currentPlayers: 1,
          maxPlayers: 3,
          difficulty: 'easy',
          isPrivate: false,
          status: 'lobby',
          createdAt: new Date().toISOString(),
        },
        {
          id: '3',
          name: 'Mystic Forest',
          description: 'Explore the enchanted woodland',
          currentPlayers: 4,
          maxPlayers: 4,
          difficulty: 'medium',
          isPrivate: false,
          status: 'active',
          createdAt: new Date().toISOString(),
        }
      ]
      setRooms(mockRooms)
      setIsLoading(false)
    }, 1000)
  }, [user, authLoading])

  const filteredRooms = rooms.filter(room => {
    const matchesSearch = room.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         room.description.toLowerCase().includes(searchQuery.toLowerCase())
    
    const matchesFilter = selectedFilter === 'all' || 
                         (selectedFilter === 'available' && room.currentPlayers < room.maxPlayers && room.status === 'lobby') ||
                         (selectedFilter === 'active' && room.status === 'active')
    
    return matchesSearch && matchesFilter
  })

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'text-green-400'
      case 'medium': return 'text-yellow-400'  
      case 'hard': return 'text-red-400'
      case 'nightmare': return 'text-purple-400'
      default: return 'text-slate-400'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'lobby': return 'text-blue-400'
      case 'active': return 'text-green-400'
      case 'completed': return 'text-slate-400'
      default: return 'text-slate-400'
    }
  }

  const handleJoinRoom = async (roomId: string) => {
    try {
      await joinRoom(roomId)
      // Redirect to game room would happen here
    } catch (error) {
      console.error('Failed to join room:', error)
    }
  }

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="spinner w-8 h-8 mx-auto mb-4" />
          <p className="text-slate-400">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="border-b border-slate-700 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-gradient-to-br from-game-primary to-game-secondary rounded-lg flex items-center justify-center">
                <Sword className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold gradient-text">AI Dungeon Arena</h1>
                <p className="text-sm text-slate-400">Welcome back, {user.username}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm">
                <Settings className="w-4 h-4 mr-2" />
                Settings
              </Button>
              <Button variant="ghost" size="sm" onClick={logout}>
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar - Player Info */}
          <div className="lg:col-span-1">
            <Card className="bg-slate-800/50 border-slate-700 mb-6">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Crown className="w-5 h-5 mr-2 text-game-primary" />
                  Player Stats
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <div className="w-20 h-20 bg-gradient-to-br from-game-primary to-game-secondary rounded-full flex items-center justify-center mx-auto mb-3">
                    <span className="text-2xl font-bold text-white">
                      {user.username.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-white">{user.username}</h3>
                  <p className="text-slate-400">Level {user.gameStats.level}</p>
                </div>
                
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Experience</span>
                    <span className="text-white">{user.gameStats.totalExperience}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Games Played</span>
                    <span className="text-white">{user.gameStats.gamesPlayed}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Games Won</span>
                    <span className="text-white">{user.gameStats.gamesWon}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Win Rate</span>
                    <span className="text-white">
                      {user.gameStats.gamesPlayed > 0 
                        ? Math.round((user.gameStats.gamesWon / user.gameStats.gamesPlayed) * 100)
                        : 0}%
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button className="w-full bg-game-primary hover:bg-game-primary/90">
                  <Plus className="w-4 h-4 mr-2" />
                  Create Room
                </Button>
                <Button variant="outline" className="w-full border-slate-600 hover:bg-slate-700">
                  <Search className="w-4 h-4 mr-2" />
                  Find Random Game
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full border-slate-600 hover:bg-slate-700"
                  onClick={() => window.location.href = '/character/create'}
                >
                  <Crown className="w-4 h-4 mr-2" />
                  Create Character
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full border-slate-600 hover:bg-slate-700"
                  onClick={() => window.location.href = '/inventory'}
                >
                  <Package className="w-4 h-4 mr-2" />
                  Inventory
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Main Area - Game Rooms */}
          <div className="lg:col-span-3">
            {/* Search and Filter */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search rooms..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-slate-800 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-game-primary focus:border-transparent"
                />
              </div>
              
              <div className="flex items-center space-x-2">
                <Filter className="w-4 h-4 text-slate-400" />
                <select
                  value={selectedFilter}
                  onChange={(e) => setSelectedFilter(e.target.value as any)}
                  className="bg-slate-800 border border-slate-600 rounded-md px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-game-primary"
                >
                  <option value="all">All Rooms</option>
                  <option value="available">Available</option>
                  <option value="active">Active</option>
                </select>
              </div>
            </div>

            {/* Room Grid */}
            {isLoading ? (
              <div className="grid gap-4 md:grid-cols-2">
                {[1, 2, 3, 4].map(i => (
                  <Card key={i} className="bg-slate-800/30 border-slate-700 animate-pulse">
                    <CardContent className="p-6">
                      <div className="h-6 bg-slate-700 rounded mb-2" />
                      <div className="h-4 bg-slate-700 rounded w-2/3 mb-4" />
                      <div className="flex justify-between items-center">
                        <div className="h-4 bg-slate-700 rounded w-1/4" />
                        <div className="h-8 bg-slate-700 rounded w-20" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <motion.div 
                className="grid gap-4 md:grid-cols-2"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                {filteredRooms.map((room, index) => (
                  <motion.div
                    key={room.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card className="game-card bg-slate-800/50 border-slate-700 hover:border-game-primary/50">
                      <CardContent className="p-6">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h3 className="text-lg font-semibold text-white mb-1">{room.name}</h3>
                            <p className="text-slate-400 text-sm">{room.description}</p>
                          </div>
                          <div className={`text-xs font-medium px-2 py-1 rounded ${getStatusColor(room.status)}`}>
                            {room.status.toUpperCase()}
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between mb-4 text-sm text-slate-400">
                          <div className="flex items-center">
                            <Users className="w-4 h-4 mr-1" />
                            <span>{room.currentPlayers}/{room.maxPlayers}</span>
                          </div>
                          <div className="flex items-center">
                            <MapPin className="w-4 h-4 mr-1" />
                            <span className={getDifficultyColor(room.difficulty)}>
                              {room.difficulty.toUpperCase()}
                            </span>
                          </div>
                          <div className="flex items-center">
                            <Clock className="w-4 h-4 mr-1" />
                            <span>Now</span>
                          </div>
                        </div>
                        
                        <Button
                          onClick={() => handleJoinRoom(room.id)}
                          disabled={room.currentPlayers >= room.maxPlayers || room.status !== 'lobby'}
                          className="w-full bg-game-primary hover:bg-game-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {room.currentPlayers >= room.maxPlayers 
                            ? 'Room Full' 
                            : room.status === 'active'
                            ? 'In Progress'
                            : 'Join Game'
                          }
                        </Button>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
                
                {filteredRooms.length === 0 && (
                  <div className="col-span-full text-center py-12">
                    <div className="text-slate-400 mb-4">
                      <Search className="w-16 h-16 mx-auto mb-4 opacity-50" />
                      <p className="text-lg">No rooms found</p>
                      <p className="text-sm">Try adjusting your search or filters</p>
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}