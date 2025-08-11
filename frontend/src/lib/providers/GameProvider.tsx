'use client'

import React, { createContext, useContext, useReducer, useEffect } from 'react'
import { useWebSocket } from '@/hooks/useWebSocket'
import { useAuth } from '@/hooks/useAuth'

// Types
interface GameState {
  currentRoom: any | null
  player: any | null
  connectedPlayers: any[]
  npcs: any[]
  gameMessages: GameMessage[]
  isConnected: boolean
  isLoading: boolean
  error: string | null
}

interface GameMessage {
  id: string
  type: 'system' | 'player' | 'npc' | 'action'
  content: string
  sender?: string
  timestamp: Date
  data?: any
}

interface GameContextType {
  state: GameState
  joinRoom: (roomId: string) => Promise<void>
  leaveRoom: () => Promise<void>
  sendMessage: (message: string) => void
  performAction: (action: string, data?: any) => void
  interactWithNPC: (npcId: string, message: string) => void
}

// Initial state
const initialState: GameState = {
  currentRoom: null,
  player: null,
  connectedPlayers: [],
  npcs: [],
  gameMessages: [],
  isConnected: false,
  isLoading: false,
  error: null,
}

// Actions
type GameAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_CONNECTED'; payload: boolean }
  | { type: 'SET_ROOM'; payload: any }
  | { type: 'SET_PLAYER'; payload: any }
  | { type: 'ADD_PLAYER'; payload: any }
  | { type: 'REMOVE_PLAYER'; payload: string }
  | { type: 'UPDATE_PLAYER'; payload: any }
  | { type: 'SET_NPCS'; payload: any[] }
  | { type: 'UPDATE_NPC'; payload: any }
  | { type: 'ADD_MESSAGE'; payload: GameMessage }
  | { type: 'CLEAR_MESSAGES' }
  | { type: 'RESET_GAME' }

// Reducer
function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload }
    
    case 'SET_ERROR':
      return { ...state, error: action.payload, isLoading: false }
    
    case 'SET_CONNECTED':
      return { ...state, isConnected: action.payload }
    
    case 'SET_ROOM':
      return { ...state, currentRoom: action.payload }
    
    case 'SET_PLAYER':
      return { ...state, player: action.payload }
    
    case 'ADD_PLAYER':
      return {
        ...state,
        connectedPlayers: [...state.connectedPlayers, action.payload]
      }
    
    case 'REMOVE_PLAYER':
      return {
        ...state,
        connectedPlayers: state.connectedPlayers.filter(p => p.id !== action.payload)
      }
    
    case 'UPDATE_PLAYER':
      return {
        ...state,
        connectedPlayers: state.connectedPlayers.map(p =>
          p.id === action.payload.id ? { ...p, ...action.payload } : p
        ),
        player: state.player?.id === action.payload.id 
          ? { ...state.player, ...action.payload }
          : state.player
      }
    
    case 'SET_NPCS':
      return { ...state, npcs: action.payload }
    
    case 'UPDATE_NPC':
      return {
        ...state,
        npcs: state.npcs.map(npc =>
          npc.id === action.payload.id ? { ...npc, ...action.payload } : npc
        )
      }
    
    case 'ADD_MESSAGE':
      return {
        ...state,
        gameMessages: [...state.gameMessages, action.payload].slice(-100) // Keep last 100 messages
      }
    
    case 'CLEAR_MESSAGES':
      return { ...state, gameMessages: [] }
    
    case 'RESET_GAME':
      return { ...initialState, isConnected: state.isConnected }
    
    default:
      return state
  }
}

// Context
const GameContext = createContext<GameContextType | null>(null)

// Provider component
export function GameProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(gameReducer, initialState)
  const { user, token } = useAuth()
  const { 
    connect, 
    disconnect, 
    sendMessage: sendWSMessage, 
    isConnected: wsConnected 
  } = useWebSocket({
    onMessage: handleWebSocketMessage,
    onConnect: () => dispatch({ type: 'SET_CONNECTED', payload: true }),
    onDisconnect: () => dispatch({ type: 'SET_CONNECTED', payload: false }),
    onError: (error) => dispatch({ type: 'SET_ERROR', payload: error.message }),
  })

  // Handle WebSocket messages
  function handleWebSocketMessage(message: any) {
    switch (message.type) {
      case 'room_joined':
        dispatch({ type: 'SET_ROOM', payload: message.data })
        addSystemMessage(`Joined room: ${message.data.name}`)
        break
      
      case 'player_joined':
        dispatch({ type: 'ADD_PLAYER', payload: message.data.player })
        addSystemMessage(`${message.data.player.name} joined the game`)
        break
      
      case 'player_left':
        dispatch({ type: 'REMOVE_PLAYER', payload: message.data.playerId })
        addSystemMessage('A player left the game')
        break
      
      case 'player_action':
        dispatch({ type: 'UPDATE_PLAYER', payload: message.data })
        addActionMessage(message.data)
        break
      
      case 'chat_message':
        addChatMessage(message.data)
        break
      
      case 'npc_interaction':
        addNPCMessage(message.data)
        break
      
      case 'npc_updated':
        dispatch({ type: 'UPDATE_NPC', payload: message.data })
        break
      
      case 'error':
        dispatch({ type: 'SET_ERROR', payload: message.error })
        break
      
      default:
        console.log('Unhandled message type:', message.type)
    }
  }

  // Message helpers
  function addSystemMessage(content: string) {
    const message: GameMessage = {
      id: generateMessageId(),
      type: 'system',
      content,
      timestamp: new Date(),
    }
    dispatch({ type: 'ADD_MESSAGE', payload: message })
  }

  function addChatMessage(data: any) {
    const message: GameMessage = {
      id: generateMessageId(),
      type: 'player',
      content: data.message,
      sender: data.playerId,
      timestamp: new Date(data.timestamp),
      data
    }
    dispatch({ type: 'ADD_MESSAGE', payload: message })
  }

  function addNPCMessage(data: any) {
    const message: GameMessage = {
      id: generateMessageId(),
      type: 'npc',
      content: data.npcResponse,
      sender: data.npcId,
      timestamp: new Date(data.timestamp),
      data
    }
    dispatch({ type: 'ADD_MESSAGE', payload: message })
  }

  function addActionMessage(data: any) {
    const message: GameMessage = {
      id: generateMessageId(),
      type: 'action',
      content: `${data.playerId} performed ${data.action}`,
      timestamp: new Date(data.timestamp),
      data
    }
    dispatch({ type: 'ADD_MESSAGE', payload: message })
  }

  function generateMessageId(): string {
    return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  // Game actions
  const joinRoom = async (roomId: string) => {
    if (!user || !token) {
      dispatch({ type: 'SET_ERROR', payload: 'Must be logged in to join a room' })
      return
    }

    dispatch({ type: 'SET_LOADING', payload: true })
    
    try {
      // Connect to WebSocket if not connected
      if (!wsConnected) {
        await connect()
        
        // Authenticate WebSocket connection
        sendWSMessage({
          type: 'authenticate',
          data: {
            token,
            database: 'ai-dungeon-arena'
          }
        })
      }

      // Join the room
      sendWSMessage({
        type: 'join_room',
        data: {
          roomId,
          playerId: user.playerId
        }
      })

      dispatch({ type: 'SET_LOADING', payload: false })
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to join room' })
    }
  }

  const leaveRoom = async () => {
    if (state.currentRoom) {
      sendWSMessage({
        type: 'leave_room',
        data: {
          roomId: state.currentRoom.id
        }
      })
      
      dispatch({ type: 'RESET_GAME' })
    }
  }

  const sendMessage = (message: string) => {
    if (!state.currentRoom) return

    sendWSMessage({
      type: 'chat_message',
      data: {
        message,
        messageType: 'public'
      }
    })
  }

  const performAction = (action: string, data?: any) => {
    if (!state.currentRoom) return

    sendWSMessage({
      type: 'player_action',
      data: {
        action,
        ...data
      }
    })
  }

  const interactWithNPC = (npcId: string, message: string) => {
    if (!state.currentRoom) return

    sendWSMessage({
      type: 'npc_interaction',
      data: {
        npcId,
        message
      }
    })
  }

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      disconnect()
    }
  }, [disconnect])

  const contextValue: GameContextType = {
    state,
    joinRoom,
    leaveRoom,
    sendMessage,
    performAction,
    interactWithNPC,
  }

  return (
    <GameContext.Provider value={contextValue}>
      {children}
    </GameContext.Provider>
  )
}

// Hook to use game context
export function useGame() {
  const context = useContext(GameContext)
  if (!context) {
    throw new Error('useGame must be used within a GameProvider')
  }
  return context
}