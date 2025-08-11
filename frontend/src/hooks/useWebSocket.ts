'use client'

import { useState, useEffect, useCallback, useRef } from 'react'

interface WebSocketOptions {
  onMessage?: (message: any) => void
  onConnect?: () => void
  onDisconnect?: () => void
  onError?: (error: Event) => void
  reconnectAttempts?: number
  reconnectDelay?: number
}

interface WebSocketHook {
  connect: () => Promise<void>
  disconnect: () => void
  sendMessage: (message: any) => void
  isConnected: boolean
  reconnectCount: number
}

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:7891'

export function useWebSocket(options: WebSocketOptions = {}): WebSocketHook {
  const {
    onMessage,
    onConnect,
    onDisconnect,
    onError,
    reconnectAttempts = 5,
    reconnectDelay = 3000,
  } = options

  const [isConnected, setIsConnected] = useState(false)
  const [reconnectCount, setReconnectCount] = useState(0)
  
  const ws = useRef<WebSocket | null>(null)
  const reconnectTimeout = useRef<NodeJS.Timeout>()
  const shouldReconnect = useRef(true)

  const connect = useCallback(async (): Promise<void> => {
    return new Promise((resolve, reject) => {
      try {
        // Close existing connection
        if (ws.current) {
          ws.current.close()
        }

        ws.current = new WebSocket(WS_URL)

        ws.current.onopen = () => {
          setIsConnected(true)
          setReconnectCount(0)
          onConnect?.()
          resolve()
        }

        ws.current.onclose = (event) => {
          setIsConnected(false)
          onDisconnect?.()
          
          // Auto-reconnect if not manually closed
          if (shouldReconnect.current && reconnectCount < reconnectAttempts) {
            setReconnectCount(prev => prev + 1)
            reconnectTimeout.current = setTimeout(() => {
              connect()
            }, reconnectDelay)
          }
        }

        ws.current.onmessage = (event) => {
          try {
            const message = JSON.parse(event.data)
            onMessage?.(message)
          } catch (error) {
            console.error('Failed to parse WebSocket message:', error)
          }
        }

        ws.current.onerror = (error) => {
          onError?.(error)
          reject(error)
        }

      } catch (error) {
        reject(error)
      }
    })
  }, [onMessage, onConnect, onDisconnect, onError, reconnectAttempts, reconnectDelay, reconnectCount])

  const disconnect = useCallback(() => {
    shouldReconnect.current = false
    
    if (reconnectTimeout.current) {
      clearTimeout(reconnectTimeout.current)
    }
    
    if (ws.current) {
      ws.current.close()
      ws.current = null
    }
    
    setIsConnected(false)
  }, [])

  const sendMessage = useCallback((message: any) => {
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify(message))
    } else {
      console.warn('WebSocket is not connected. Message not sent:', message)
    }
  }, [])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      shouldReconnect.current = false
      if (reconnectTimeout.current) {
        clearTimeout(reconnectTimeout.current)
      }
      if (ws.current) {
        ws.current.close()
      }
    }
  }, [])

  return {
    connect,
    disconnect,
    sendMessage,
    isConnected,
    reconnectCount,
  }
}