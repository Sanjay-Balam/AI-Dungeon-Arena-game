'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Sword, Shield, Zap, Crown, Dice1 } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { useAuth } from '@/hooks/useAuth'

const characterClasses = [
  {
    id: 'warrior',
    name: 'Warrior',
    description: 'Masters of combat with sword and shield. High health and physical damage.',
    icon: '⚔️',
    stats: {
      health: 120,
      mana: 30,
      attack: 18,
      defense: 15,
      speed: 10,
      magic: 5
    },
    abilities: ['Sword Strike', 'Shield Block', 'Berserker Rage'],
    primaryStat: 'Strength',
    difficulty: 'Beginner'
  },
  {
    id: 'mage',
    name: 'Mage',
    description: 'Wielders of arcane magic. High mana and magical damage but fragile.',
    icon: '🔮',
    stats: {
      health: 70,
      mana: 120,
      attack: 8,
      defense: 8,
      speed: 12,
      magic: 20
    },
    abilities: ['Fireball', 'Ice Shard', 'Mana Shield'],
    primaryStat: 'Intelligence',
    difficulty: 'Advanced'
  },
  {
    id: 'rogue',
    name: 'Rogue',
    description: 'Swift and deadly assassins. High speed and critical hit chance.',
    icon: '🗡️',
    stats: {
      health: 90,
      mana: 50,
      attack: 15,
      defense: 10,
      speed: 18,
      magic: 8
    },
    abilities: ['Sneak Attack', 'Poison Blade', 'Shadow Step'],
    primaryStat: 'Dexterity',
    difficulty: 'Intermediate'
  },
  {
    id: 'paladin',
    name: 'Paladin',
    description: 'Holy warriors with healing magic. Balanced offense and defense.',
    icon: '✨',
    stats: {
      health: 100,
      mana: 80,
      attack: 14,
      defense: 13,
      speed: 11,
      magic: 12
    },
    abilities: ['Holy Strike', 'Heal', 'Divine Protection'],
    primaryStat: 'Wisdom',
    difficulty: 'Intermediate'
  }
]

const statNames = {
  health: 'Health',
  mana: 'Mana',
  attack: 'Attack',
  defense: 'Defense',
  speed: 'Speed',
  magic: 'Magic'
}

const statIcons = {
  health: '❤️',
  mana: '💙',
  attack: '⚔️',
  defense: '🛡️',
  speed: '💨',
  magic: '✨'
}

export default function CharacterCreatePage() {
  const { user } = useAuth()
  const [selectedClass, setSelectedClass] = useState<string | null>(null)
  const [characterName, setCharacterName] = useState('')
  const [isCreating, setIsCreating] = useState(false)

  const handleCreateCharacter = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedClass || !characterName.trim()) return

    setIsCreating(true)
    
    try {
      // Simulate character creation
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // In real app, this would create character via API
      console.log('Creating character:', {
        name: characterName,
        class: selectedClass,
        userId: user?.id
      })
      
      // Redirect to dashboard after creation
      window.location.href = '/dashboard'
    } catch (error) {
      console.error('Failed to create character:', error)
    } finally {
      setIsCreating(false)
    }
  }

  const selectedClassData = selectedClass 
    ? characterClasses.find(c => c.id === selectedClass)
    : null

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Beginner': return 'text-green-400'
      case 'Intermediate': return 'text-yellow-400'
      case 'Advanced': return 'text-red-400'
      default: return 'text-slate-400'
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4">
      <div className="container mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <Link href="/dashboard" className="inline-flex items-center text-slate-400 hover:text-white mb-4 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Link>
          
          <div className="text-center">
            <div className="flex items-center justify-center mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-game-primary to-game-secondary rounded-lg flex items-center justify-center">
                <Crown className="w-6 h-6 text-white" />
              </div>
            </div>
            <h1 className="text-3xl font-bold gradient-text mb-2">Create Your Character</h1>
            <p className="text-slate-400">Choose your class and begin your adventure</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Class Selection */}
          <div className="lg:col-span-2">
            <Card className="bg-slate-800/50 border-slate-700 mb-6">
              <CardHeader>
                <CardTitle className="text-white">Choose Your Class</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4">
                  {characterClasses.map((characterClass) => (
                    <motion.div
                      key={characterClass.id}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <Card 
                        className={`game-card cursor-pointer transition-all ${
                          selectedClass === characterClass.id
                            ? 'border-game-primary bg-game-primary/10'
                            : 'border-slate-700 bg-slate-800/50 hover:border-slate-600'
                        }`}
                        onClick={() => setSelectedClass(characterClass.id)}
                      >
                        <CardContent className="p-4">
                          <div className="text-center mb-4">
                            <div className="text-3xl mb-2">{characterClass.icon}</div>
                            <h3 className="text-lg font-semibold text-white mb-1">
                              {characterClass.name}
                            </h3>
                            <p className={`text-xs font-medium ${getDifficultyColor(characterClass.difficulty)}`}>
                              {characterClass.difficulty}
                            </p>
                          </div>
                          
                          <p className="text-slate-400 text-sm mb-4 line-clamp-3">
                            {characterClass.description}
                          </p>

                          {/* Quick Stats Preview */}
                          <div className="grid grid-cols-3 gap-2 text-xs">
                            <div className="text-center">
                              <div className="text-red-400">❤️ {characterClass.stats.health}</div>
                              <div className="text-slate-400">Health</div>
                            </div>
                            <div className="text-center">
                              <div className="text-blue-400">💙 {characterClass.stats.mana}</div>
                              <div className="text-slate-400">Mana</div>
                            </div>
                            <div className="text-center">
                              <div className="text-yellow-400">⚔️ {characterClass.stats.attack}</div>
                              <div className="text-slate-400">Attack</div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Character Name */}
            {selectedClass && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card className="bg-slate-800/50 border-slate-700">
                  <CardHeader>
                    <CardTitle className="text-white">Character Details</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleCreateCharacter}>
                      <div className="mb-6">
                        <label htmlFor="characterName" className="block text-sm font-medium text-slate-300 mb-2">
                          Character Name
                        </label>
                        <input
                          id="characterName"
                          type="text"
                          value={characterName}
                          onChange={(e) => setCharacterName(e.target.value)}
                          className="w-full px-3 py-2 bg-slate-900 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-game-primary focus:border-transparent"
                          placeholder="Enter your character's name"
                          maxLength={20}
                        />
                        <p className="text-xs text-slate-400 mt-1">
                          {characterName.length}/20 characters
                        </p>
                      </div>

                      <Button
                        type="submit"
                        disabled={!selectedClass || !characterName.trim() || isCreating}
                        className="w-full bg-game-primary hover:bg-game-primary/90 py-3"
                      >
                        {isCreating ? (
                          <>
                            <div className="spinner mr-2" />
                            Creating Character...
                          </>
                        ) : (
                          <>
                            <Dice1 className="w-4 h-4 mr-2" />
                            Create Character
                          </>
                        )}
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </div>

          {/* Class Details Sidebar */}
          <div className="lg:col-span-1">
            {selectedClassData ? (
              <motion.div
                key={selectedClassData.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <Card className="bg-slate-800/50 border-slate-700 sticky top-4">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center">
                      <span className="text-2xl mr-3">{selectedClassData.icon}</span>
                      {selectedClassData.name}
                    </CardTitle>
                    <p className={`text-sm font-medium ${getDifficultyColor(selectedClassData.difficulty)}`}>
                      {selectedClassData.difficulty} Class
                    </p>
                  </CardHeader>
                  
                  <CardContent className="space-y-6">
                    <p className="text-slate-400 text-sm leading-relaxed">
                      {selectedClassData.description}
                    </p>

                    {/* Primary Stat */}
                    <div>
                      <h4 className="text-white font-medium mb-2">Primary Attribute</h4>
                      <div className="bg-slate-700/50 rounded-lg p-3">
                        <p className="text-game-primary font-medium">
                          {selectedClassData.primaryStat}
                        </p>
                      </div>
                    </div>

                    {/* Detailed Stats */}
                    <div>
                      <h4 className="text-white font-medium mb-3">Base Stats</h4>
                      <div className="space-y-3">
                        {Object.entries(selectedClassData.stats).map(([stat, value]) => (
                          <div key={stat} className="flex items-center justify-between">
                            <div className="flex items-center">
                              <span className="mr-2">{statIcons[stat as keyof typeof statIcons]}</span>
                              <span className="text-slate-300 text-sm">
                                {statNames[stat as keyof typeof statNames]}
                              </span>
                            </div>
                            <div className="flex items-center">
                              <span className="text-white font-medium mr-2">{value}</span>
                              <div className="w-16 bg-slate-700 rounded-full h-1">
                                <div
                                  className="bg-game-primary h-1 rounded-full"
                                  style={{ width: `${(value / 20) * 100}%` }}
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Starting Abilities */}
                    <div>
                      <h4 className="text-white font-medium mb-3">Starting Abilities</h4>
                      <div className="space-y-2">
                        {selectedClassData.abilities.map((ability, index) => (
                          <div
                            key={ability}
                            className="bg-slate-700/30 rounded-lg p-2 border border-slate-600/50"
                          >
                            <span className="text-slate-300 text-sm">{ability}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ) : (
              <Card className="bg-slate-800/50 border-slate-700">
                <CardContent className="p-8 text-center">
                  <div className="text-slate-400 mb-4">
                    <Crown className="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <p className="text-lg font-medium mb-2">Select a Class</p>
                    <p className="text-sm">Choose a character class to see detailed information</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}