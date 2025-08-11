'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Send, 
  Sword, 
  Shield, 
  Heart, 
  Zap, 
  Users, 
  Settings,
  Menu,
  X,
  Dice6,
  Crown
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { useAuth } from '@/hooks/useAuth'
import { useGame } from '@/lib/providers/GameProvider'

interface GameMessage {
  id: string
  type: 'system' | 'chat' | 'action' | 'combat' | 'story'
  content: string
  author?: string
  timestamp: string
  metadata?: any
}

interface Player {
  id: string
  username: string
  character: {
    name: string
    class: string
    level: number
    health: number
    maxHealth: number
    mana: number
    maxMana: number
    status: 'alive' | 'dead' | 'unconscious'
  }
  position: { x: number; y: number }
  isOnline: boolean
}

export default function GameRoomPage() {
  const { roomId } = useParams()
  const { user } = useAuth()
  const { state: gameState, sendMessage, leaveRoom } = useGame()
  
  const [messages, setMessages] = useState<GameMessage[]>([])
  const [players, setPlayers] = useState<Player[]>([])
  const [inputMessage, setInputMessage] = useState('')
  const [selectedAction, setSelectedAction] = useState<string | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      window.location.href = '/auth/login'
      return
    }

    // Simulate joining game room and loading initial data
    setTimeout(() => {
      setMessages([
        {
          id: '1',
          type: 'system',
          content: `Welcome to the dungeon, ${user.username}! You find yourself at the entrance of a dark, mysterious cave.`,
          timestamp: new Date().toISOString()
        },
        {
          id: '2',
          type: 'story',
          content: 'The ancient stone walls are covered in mysterious runes that seem to glow faintly in the darkness. You can hear the distant sound of dripping water echoing through the corridors.',
          timestamp: new Date().toISOString()
        }
      ])

      setPlayers([
        {
          id: '1',
          username: user.username,
          character: {
            name: user.username,
            class: 'warrior',
            level: 1,
            health: 100,
            maxHealth: 100,
            mana: 50,
            maxMana: 50,
            status: 'alive'
          },
          position: { x: 0, y: 0 },
          isOnline: true
        }
      ])

      setIsLoading(false)
    }, 1000)
  }, [user])

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!inputMessage.trim()) return

    const newMessage: GameMessage = {
      id: Date.now().toString(),
      type: 'chat',
      content: inputMessage,
      author: user?.username,
      timestamp: new Date().toISOString()
    }

    setMessages(prev => [...prev, newMessage])
    setInputMessage('')

    // Send to backend via WebSocket
    sendMessage({
      type: 'chat',
      content: inputMessage,
      roomId: roomId as string
    })
  }

  const handleAction = async (action: string) => {
    setSelectedAction(action)
    
    const actionMessage: GameMessage = {
      id: Date.now().toString(),
      type: 'action',
      content: `${user?.username} attempts to ${action}`,
      timestamp: new Date().toISOString()
    }

    setMessages(prev => [...prev, actionMessage])

    // Send action to backend
    sendMessage({
      type: 'action',
      action,
      roomId: roomId as string
    })

    // Simulate response after delay
    setTimeout(() => {
      const responses = {
        'move forward': 'You cautiously move deeper into the dungeon. The air grows colder.',
        'examine surroundings': 'You notice ancient scratch marks on the walls and a faint magical aura.',
        'attack': 'There are no enemies visible to attack.',
        'cast spell': 'You channel your magical energy, causing your hands to glow briefly.',
        'search for treasure': 'You search carefully but find nothing of value here.',
        'rest': 'You take a moment to catch your breath and recover some energy.'
      }

      const responseMessage: GameMessage = {
        id: (Date.now() + 1).toString(),
        type: 'story',
        content: responses[action as keyof typeof responses] || 'You perform the action.',
        timestamp: new Date().toISOString()
      }

      setMessages(prev => [...prev, responseMessage])
      setSelectedAction(null)
    }, 1500)
  }

  const getMessageTypeColor = (type: string) => {
    switch (type) {
      case 'system': return 'text-yellow-400'
      case 'chat': return 'text-white'
      case 'action': return 'text-blue-400'
      case 'combat': return 'text-red-400'
      case 'story': return 'text-green-400'
      default: return 'text-slate-300'
    }
  }

  const formatPlayerClass = (playerClass: string) => {
    return playerClass.charAt(0).toUpperCase() + playerClass.slice(1)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="spinner w-8 h-8 mx-auto mb-4" />
          <p className="text-slate-400">Entering the dungeon...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex">
      {/* Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.aside
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            exit={{ x: -300 }}
            className="fixed inset-y-0 left-0 w-80 bg-slate-800/95 backdrop-blur-sm border-r border-slate-700 z-50 lg:relative lg:translate-x-0"
          >
            <div className="flex items-center justify-between p-4 border-b border-slate-700">
              <h2 className="text-lg font-semibold text-white">Game Info</h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSidebarOpen(false)}
                className="lg:hidden"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>

            <div className="p-4 space-y-4">
              {/* Players */}
              <Card className="bg-slate-700/50 border-slate-600">
                <CardHeader className="pb-2">
                  <CardTitle className="text-white text-sm flex items-center">
                    <Users className="w-4 h-4 mr-2" />
                    Players ({players.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {players.map(player => (
                    <div key={player.id} className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className={`w-2 h-2 rounded-full ${player.isOnline ? 'bg-green-400' : 'bg-slate-500'}`} />
                        <span className="text-white text-sm">{player.username}</span>
                        {player.id === '1' && <Crown className="w-3 h-3 text-yellow-400" />}
                      </div>
                      <span className="text-slate-400 text-xs">
                        Lvl {player.character.level}
                      </span>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Character Stats */}
              {players[0] && (
                <Card className="bg-slate-700/50 border-slate-600">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-white text-sm">Character</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="text-center">
                      <h3 className="text-white font-medium">{players[0].character.name}</h3>
                      <p className="text-slate-400 text-sm">{formatPlayerClass(players[0].character.class)}</p>
                    </div>
                    
                    {/* Health Bar */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-red-400 text-sm flex items-center">
                          <Heart className="w-3 h-3 mr-1" />
                          Health
                        </span>
                        <span className="text-white text-sm">
                          {players[0].character.health}/{players[0].character.maxHealth}
                        </span>
                      </div>
                      <div className="w-full bg-slate-600 rounded-full h-2">
                        <div
                          className="bg-red-500 h-2 rounded-full transition-all"
                          style={{
                            width: `${(players[0].character.health / players[0].character.maxHealth) * 100}%`
                          }}
                        />
                      </div>
                    </div>

                    {/* Mana Bar */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-blue-400 text-sm flex items-center">
                          <Zap className="w-3 h-3 mr-1" />
                          Mana
                        </span>
                        <span className="text-white text-sm">
                          {players[0].character.mana}/{players[0].character.maxMana}
                        </span>
                      </div>
                      <div className="w-full bg-slate-600 rounded-full h-2">
                        <div
                          className="bg-blue-500 h-2 rounded-full transition-all"
                          style={{
                            width: `${(players[0].character.mana / players[0].character.maxMana) * 100}%`
                          }}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Quick Actions */}
              <Card className="bg-slate-700/50 border-slate-600">
                <CardHeader className="pb-2">
                  <CardTitle className="text-white text-sm">Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-2">
                  {[
                    { action: 'move forward', icon: '↑', label: 'Move' },
                    { action: 'examine surroundings', icon: '👁', label: 'Examine' },
                    { action: 'attack', icon: '⚔', label: 'Attack' },
                    { action: 'cast spell', icon: '✨', label: 'Magic' },
                    { action: 'search for treasure', icon: '💰', label: 'Search' },
                    { action: 'rest', icon: '😴', label: 'Rest' }
                  ].map(({ action, icon, label }) => (
                    <Button
                      key={action}
                      variant="outline"
                      size="sm"
                      onClick={() => handleAction(action)}
                      disabled={selectedAction === action}
                      className="border-slate-600 hover:bg-slate-700 text-white text-xs p-2 h-auto flex flex-col"
                    >
                      <span className="text-base mb-1">{icon}</span>
                      <span>{label}</span>
                    </Button>
                  ))}
                </CardContent>
              </Card>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Game Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="bg-slate-800/50 backdrop-blur-sm border-b border-slate-700 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="lg:hidden"
              >
                <Menu className="w-4 h-4" />
              </Button>
              
              <div className="flex items-center space-x-2">
                <Sword className="w-5 h-5 text-game-primary" />
                <h1 className="text-lg font-semibold text-white">Dungeon Room #{roomId}</h1>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="sm">
                <Settings className="w-4 h-4" />
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={leaveRoom}
                className="border-slate-600 hover:bg-slate-700"
              >
                Leave Room
              </Button>
            </div>
          </div>
        </header>

        {/* Game Messages */}
        <div className="flex-1 p-4 overflow-y-auto">
          <div className="max-w-4xl mx-auto space-y-3">
            <AnimatePresence>
              {messages.map((message) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`p-3 rounded-lg ${
                    message.type === 'story' 
                      ? 'bg-slate-700/30 border border-slate-600/50' 
                      : 'bg-slate-800/30'
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    {message.type === 'story' && (
                      <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-white text-sm">📖</span>
                      </div>
                    )}
                    {message.type === 'action' && (
                      <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Dice6 className="w-4 h-4 text-white" />
                      </div>
                    )}
                    {message.type === 'chat' && (
                      <div className="w-8 h-8 bg-gradient-to-br from-slate-500 to-slate-600 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-white text-xs">
                          {message.author?.charAt(0).toUpperCase()}
                        </span>
                      </div>
                    )}
                    
                    <div className="flex-1 min-w-0">
                      {message.author && (
                        <p className="text-slate-400 text-sm mb-1">
                          {message.author}
                        </p>
                      )}
                      <p className={`${getMessageTypeColor(message.type)} leading-relaxed`}>
                        {message.content}
                      </p>
                      <p className="text-slate-500 text-xs mt-1">
                        {new Date(message.timestamp).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            
            {selectedAction && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center justify-center p-4"
              >
                <div className="flex items-center space-x-2 text-slate-400">
                  <div className="spinner w-4 h-4" />
                  <span>Processing action...</span>
                </div>
              </motion.div>
            )}
          </div>
        </div>

        {/* Chat Input */}
        <div className="border-t border-slate-700 p-4">
          <form onSubmit={handleSendMessage} className="max-w-4xl mx-auto">
            <div className="flex space-x-2">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Type your message or describe your action..."
                className="flex-1 px-4 py-2 bg-slate-800 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-game-primary focus:border-transparent"
              />
              <Button
                type="submit"
                disabled={!inputMessage.trim()}
                className="bg-game-primary hover:bg-game-primary/90 px-6"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}