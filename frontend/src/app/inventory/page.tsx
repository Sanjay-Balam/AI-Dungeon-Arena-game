'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Sword, 
  Shield, 
  Crown, 
  Package, 
  ArrowLeft, 
  Star, 
  Trash2, 
  Eye,
  Plus,
  Filter,
  Search,
  Grid3X3,
  List
} from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { useAuth } from '@/hooks/useAuth'

interface InventoryItem {
  id: string
  name: string
  type: 'weapon' | 'armor' | 'potion' | 'misc'
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary'
  level: number
  stats?: {
    attack?: number
    defense?: number
    magic?: number
    health?: number
    mana?: number
  }
  description: string
  icon: string
  quantity: number
  equipped?: boolean
  value: number
}

const mockInventory: InventoryItem[] = [
  {
    id: '1',
    name: 'Iron Sword',
    type: 'weapon',
    rarity: 'common',
    level: 1,
    stats: { attack: 12 },
    description: 'A sturdy iron sword. Reliable and well-balanced.',
    icon: '⚔️',
    quantity: 1,
    equipped: true,
    value: 50
  },
  {
    id: '2',
    name: 'Leather Armor',
    type: 'armor',
    rarity: 'common',
    level: 1,
    stats: { defense: 8 },
    description: 'Basic leather armor that provides modest protection.',
    icon: '🛡️',
    quantity: 1,
    equipped: true,
    value: 40
  },
  {
    id: '3',
    name: 'Health Potion',
    type: 'potion',
    rarity: 'common',
    level: 1,
    stats: { health: 50 },
    description: 'Restores 50 health points when consumed.',
    icon: '🧪',
    quantity: 5,
    value: 25
  },
  {
    id: '4',
    name: 'Dragon Scale Shield',
    type: 'armor',
    rarity: 'rare',
    level: 5,
    stats: { defense: 25, magic: 5 },
    description: 'A shield crafted from ancient dragon scales. Provides excellent protection.',
    icon: '🛡️',
    quantity: 1,
    value: 200
  },
  {
    id: '5',
    name: 'Mystic Crystal',
    type: 'misc',
    rarity: 'epic',
    level: 3,
    stats: { mana: 30 },
    description: 'A mysterious crystal that pulses with magical energy.',
    icon: '💎',
    quantity: 1,
    value: 150
  }
]

const itemTypeIcons = {
  weapon: '⚔️',
  armor: '🛡️',
  potion: '🧪',
  misc: '📦'
}

const rarityColors = {
  common: 'border-slate-500 bg-slate-500/10',
  uncommon: 'border-green-500 bg-green-500/10',
  rare: 'border-blue-500 bg-blue-500/10',
  epic: 'border-purple-500 bg-purple-500/10',
  legendary: 'border-yellow-500 bg-yellow-500/10'
}

const rarityTextColors = {
  common: 'text-slate-400',
  uncommon: 'text-green-400',
  rare: 'text-blue-400',
  epic: 'text-purple-400',
  legendary: 'text-yellow-400'
}

export default function InventoryPage() {
  const { user } = useAuth()
  const [items, setItems] = useState<InventoryItem[]>(mockInventory)
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null)
  const [filterType, setFilterType] = useState<string>('all')
  const [filterRarity, setFilterRarity] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [sortBy, setSortBy] = useState<'name' | 'rarity' | 'level' | 'value'>('name')

  useEffect(() => {
    if (!user) {
      window.location.href = '/auth/login'
    }
  }, [user])

  const filteredItems = items
    .filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesType = filterType === 'all' || item.type === filterType
      const matchesRarity = filterRarity === 'all' || item.rarity === filterRarity
      return matchesSearch && matchesType && matchesRarity
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name)
        case 'rarity':
          const rarityOrder = ['common', 'uncommon', 'rare', 'epic', 'legendary']
          return rarityOrder.indexOf(b.rarity) - rarityOrder.indexOf(a.rarity)
        case 'level':
          return b.level - a.level
        case 'value':
          return b.value - a.value
        default:
          return 0
      }
    })

  const handleEquipItem = (item: InventoryItem) => {
    if (item.type === 'potion') return // Can't equip consumables

    setItems(prev => prev.map(i => ({
      ...i,
      equipped: i.type === item.type ? i.id === item.id : i.equipped
    })))
  }

  const handleUseItem = (item: InventoryItem) => {
    if (item.type !== 'potion') return

    setItems(prev => prev.map(i => 
      i.id === item.id 
        ? { ...i, quantity: Math.max(0, i.quantity - 1) }
        : i
    ).filter(i => i.quantity > 0))
  }

  const handleDeleteItem = (item: InventoryItem) => {
    setItems(prev => prev.filter(i => i.id !== item.id))
    if (selectedItem?.id === item.id) {
      setSelectedItem(null)
    }
  }

  const getTotalValue = () => {
    return items.reduce((total, item) => total + (item.value * item.quantity), 0)
  }

  if (!user) {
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
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <Link href="/dashboard" className="inline-flex items-center text-slate-400 hover:text-white mb-4 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Link>
          
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold gradient-text mb-2">Inventory</h1>
              <div className="flex items-center space-x-4 text-sm text-slate-400">
                <span>Items: {items.length}</span>
                <span>•</span>
                <span>Total Value: {getTotalValue()}g</span>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('grid')}
              >
                <Grid3X3 className="w-4 h-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('list')}
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-4 gap-6">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1">
            <Card className="bg-slate-800/50 border-slate-700 mb-6">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Filter className="w-4 h-4 mr-2" />
                  Filters
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Search */}
                <div>
                  <label className="text-sm text-slate-400 mb-2 block">Search</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search items..."
                      className="w-full pl-10 pr-3 py-2 bg-slate-900 border border-slate-600 rounded-md text-white text-sm focus:outline-none focus:ring-2 focus:ring-game-primary"
                    />
                  </div>
                </div>

                {/* Item Type Filter */}
                <div>
                  <label className="text-sm text-slate-400 mb-2 block">Type</label>
                  <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-600 rounded-md px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-game-primary"
                  >
                    <option value="all">All Types</option>
                    <option value="weapon">Weapons</option>
                    <option value="armor">Armor</option>
                    <option value="potion">Potions</option>
                    <option value="misc">Miscellaneous</option>
                  </select>
                </div>

                {/* Rarity Filter */}
                <div>
                  <label className="text-sm text-slate-400 mb-2 block">Rarity</label>
                  <select
                    value={filterRarity}
                    onChange={(e) => setFilterRarity(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-600 rounded-md px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-game-primary"
                  >
                    <option value="all">All Rarities</option>
                    <option value="common">Common</option>
                    <option value="uncommon">Uncommon</option>
                    <option value="rare">Rare</option>
                    <option value="epic">Epic</option>
                    <option value="legendary">Legendary</option>
                  </select>
                </div>

                {/* Sort By */}
                <div>
                  <label className="text-sm text-slate-400 mb-2 block">Sort By</label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="w-full bg-slate-900 border border-slate-600 rounded-md px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-game-primary"
                  >
                    <option value="name">Name</option>
                    <option value="rarity">Rarity</option>
                    <option value="level">Level</option>
                    <option value="value">Value</option>
                  </select>
                </div>
              </CardContent>
            </Card>

            {/* Equipped Items */}
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Crown className="w-4 h-4 mr-2" />
                  Equipped
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {items.filter(item => item.equipped).map(item => (
                    <div key={item.id} className="flex items-center space-x-2 p-2 bg-slate-700/30 rounded-md">
                      <span className="text-lg">{item.icon}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-sm font-medium truncate">{item.name}</p>
                        <p className={`text-xs ${rarityTextColors[item.rarity]}`}>
                          {item.rarity.charAt(0).toUpperCase() + item.rarity.slice(1)}
                        </p>
                      </div>
                    </div>
                  ))}
                  {items.filter(item => item.equipped).length === 0 && (
                    <p className="text-slate-400 text-sm text-center py-4">No equipped items</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Items Grid/List */}
          <div className="lg:col-span-2">
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Package className="w-4 h-4 mr-2" />
                  Items ({filteredItems.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {filteredItems.length === 0 ? (
                  <div className="text-center py-12">
                    <Package className="w-16 h-16 mx-auto text-slate-600 mb-4" />
                    <p className="text-slate-400">No items found</p>
                  </div>
                ) : (
                  <div className={
                    viewMode === 'grid' 
                      ? 'grid grid-cols-2 sm:grid-cols-3 gap-3'
                      : 'space-y-2'
                  }>
                    <AnimatePresence>
                      {filteredItems.map((item, index) => (
                        <motion.div
                          key={item.id}
                          layout
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          transition={{ delay: index * 0.02 }}
                        >
                          <Card
                            className={`cursor-pointer transition-all hover:scale-105 ${
                              rarityColors[item.rarity]
                            } ${
                              selectedItem?.id === item.id ? 'ring-2 ring-game-primary' : ''
                            }`}
                            onClick={() => setSelectedItem(item)}
                          >
                            <CardContent className={viewMode === 'grid' ? 'p-3' : 'p-4'}>
                              {viewMode === 'grid' ? (
                                <div className="text-center">
                                  <div className="relative mb-2">
                                    <span className="text-2xl">{item.icon}</span>
                                    {item.equipped && (
                                      <Star className="absolute -top-1 -right-1 w-3 h-3 text-yellow-400 fill-current" />
                                    )}
                                    {item.quantity > 1 && (
                                      <span className="absolute -bottom-1 -right-1 bg-slate-700 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                                        {item.quantity}
                                      </span>
                                    )}
                                  </div>
                                  <h3 className="text-white text-sm font-medium mb-1 truncate">
                                    {item.name}
                                  </h3>
                                  <p className={`text-xs ${rarityTextColors[item.rarity]}`}>
                                    {item.rarity}
                                  </p>
                                  <p className="text-slate-400 text-xs">Lvl {item.level}</p>
                                </div>
                              ) : (
                                <div className="flex items-center space-x-4">
                                  <div className="relative">
                                    <span className="text-xl">{item.icon}</span>
                                    {item.equipped && (
                                      <Star className="absolute -top-1 -right-1 w-3 h-3 text-yellow-400 fill-current" />
                                    )}
                                  </div>
                                  <div className="flex-1">
                                    <h3 className="text-white font-medium">{item.name}</h3>
                                    <div className="flex items-center space-x-2 text-sm">
                                      <span className={rarityTextColors[item.rarity]}>
                                        {item.rarity}
                                      </span>
                                      <span className="text-slate-400">•</span>
                                      <span className="text-slate-400">Level {item.level}</span>
                                      {item.quantity > 1 && (
                                        <>
                                          <span className="text-slate-400">•</span>
                                          <span className="text-slate-400">x{item.quantity}</span>
                                        </>
                                      )}
                                    </div>
                                  </div>
                                  <div className="text-right">
                                    <p className="text-white font-medium">{item.value}g</p>
                                  </div>
                                </div>
                              )}
                            </CardContent>
                          </Card>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Item Details */}
          <div className="lg:col-span-1">
            {selectedItem ? (
              <motion.div
                key={selectedItem.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <Card className={`${rarityColors[selectedItem.rarity]}`}>
                  <CardHeader>
                    <div className="text-center">
                      <div className="relative inline-block mb-2">
                        <span className="text-4xl">{selectedItem.icon}</span>
                        {selectedItem.equipped && (
                          <Star className="absolute -top-1 -right-1 w-4 h-4 text-yellow-400 fill-current" />
                        )}
                      </div>
                      <CardTitle className="text-white text-lg">
                        {selectedItem.name}
                      </CardTitle>
                      <div className="flex items-center justify-center space-x-2 text-sm mt-1">
                        <span className={rarityTextColors[selectedItem.rarity]}>
                          {selectedItem.rarity.toUpperCase()}
                        </span>
                        <span className="text-slate-400">•</span>
                        <span className="text-slate-400">Level {selectedItem.level}</span>
                      </div>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="space-y-4">
                    <p className="text-slate-300 text-sm leading-relaxed">
                      {selectedItem.description}
                    </p>

                    {/* Stats */}
                    {selectedItem.stats && Object.keys(selectedItem.stats).length > 0 && (
                      <div>
                        <h4 className="text-white font-medium mb-2">Stats</h4>
                        <div className="space-y-1">
                          {Object.entries(selectedItem.stats).map(([stat, value]) => (
                            <div key={stat} className="flex items-center justify-between text-sm">
                              <span className="text-slate-400 capitalize">{stat}</span>
                              <span className="text-green-400">+{value}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Item Info */}
                    <div className="pt-2 border-t border-slate-600">
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-slate-400">Type</span>
                        <span className="text-white capitalize">{selectedItem.type}</span>
                      </div>
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-slate-400">Value</span>
                        <span className="text-white">{selectedItem.value}g</span>
                      </div>
                      {selectedItem.quantity > 1 && (
                        <div className="flex justify-between text-sm mb-2">
                          <span className="text-slate-400">Quantity</span>
                          <span className="text-white">{selectedItem.quantity}</span>
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="space-y-2">
                      {selectedItem.type === 'potion' ? (
                        <Button
                          onClick={() => handleUseItem(selectedItem)}
                          className="w-full bg-green-600 hover:bg-green-500"
                        >
                          Use Item
                        </Button>
                      ) : (
                        <Button
                          onClick={() => handleEquipItem(selectedItem)}
                          disabled={selectedItem.equipped}
                          className="w-full bg-game-primary hover:bg-game-primary/90"
                        >
                          {selectedItem.equipped ? 'Equipped' : 'Equip'}
                        </Button>
                      )}
                      
                      <div className="grid grid-cols-2 gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-slate-600 hover:bg-slate-700"
                        >
                          <Eye className="w-3 h-3 mr-1" />
                          Inspect
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteItem(selectedItem)}
                          className="border-red-600 text-red-400 hover:bg-red-600/10"
                        >
                          <Trash2 className="w-3 h-3 mr-1" />
                          Delete
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ) : (
              <Card className="bg-slate-800/50 border-slate-700">
                <CardContent className="p-8 text-center">
                  <Package className="w-16 h-16 mx-auto text-slate-600 mb-4" />
                  <p className="text-slate-400 font-medium mb-2">Select an Item</p>
                  <p className="text-slate-500 text-sm">
                    Click on an item to view its details and actions
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}