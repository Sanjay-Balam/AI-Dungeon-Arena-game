'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'

interface User {
  id: string
  username: string
  email: string
  profile: {
    avatar: string
    displayName: string
    bio: string
  }
  gameStats: {
    level: number
    totalExperience: number
    gamesPlayed: number
    gamesWon: number
  }
  playerId?: string
}

interface AuthState {
  user: User | null
  token: string | null
  refreshToken: string | null
  isLoading: boolean
  isAuthenticated: boolean
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:7890'

export function useAuth() {
  const [state, setState] = useState<AuthState>({
    user: null,
    token: null,
    refreshToken: null,
    isLoading: true,
    isAuthenticated: false,
  })
  
  const router = useRouter()

  // Initialize auth state from localStorage
  useEffect(() => {
    const initAuth = async () => {
      try {
        const token = localStorage.getItem('auth_token')
        const refreshToken = localStorage.getItem('refresh_token')
        
        if (token) {
          // Verify token and get user data
          const response = await fetch(`${API_BASE_URL}/auth/me`, {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
          })
          
          if (response.ok) {
            const data = await response.json()
            setState({
              user: data.data.user,
              token,
              refreshToken,
              isLoading: false,
              isAuthenticated: true,
            })
          } else {
            // Token might be expired, try to refresh
            if (refreshToken) {
              await refreshTokens(refreshToken)
            } else {
              clearAuthData()
            }
          }
        } else {
          setState(prev => ({ ...prev, isLoading: false }))
        }
      } catch (error) {
        console.error('Auth initialization error:', error)
        clearAuthData()
      }
    }

    initAuth()
  }, [])

  const refreshTokens = async (refreshToken: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refreshToken }),
      })

      if (response.ok) {
        const data = await response.json()
        const newToken = data.data.token
        
        localStorage.setItem('auth_token', newToken)
        
        // Get updated user data
        const userResponse = await fetch(`${API_BASE_URL}/auth/me`, {
          headers: {
            'Authorization': `Bearer ${newToken}`,
            'Content-Type': 'application/json',
          },
        })

        if (userResponse.ok) {
          const userData = await userResponse.json()
          setState({
            user: userData.data.user,
            token: newToken,
            refreshToken,
            isLoading: false,
            isAuthenticated: true,
          })
        }
      } else {
        clearAuthData()
      }
    } catch (error) {
      console.error('Token refresh error:', error)
      clearAuthData()
    }
  }

  const clearAuthData = () => {
    localStorage.removeItem('auth_token')
    localStorage.removeItem('refresh_token')
    setState({
      user: null,
      token: null,
      refreshToken: null,
      isLoading: false,
      isAuthenticated: false,
    })
  }

  const login = async (username: string, password: string) => {
    setState(prev => ({ ...prev, isLoading: true }))
    
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      })

      const data = await response.json()

      if (response.ok && data.success) {
        const { user, token, refreshToken } = data.data
        
        localStorage.setItem('auth_token', token)
        localStorage.setItem('refresh_token', refreshToken)
        
        setState({
          user,
          token,
          refreshToken,
          isLoading: false,
          isAuthenticated: true,
        })

        toast.success(`Welcome back, ${user.username}!`)
        router.push('/dashboard')
      } else {
        setState(prev => ({ ...prev, isLoading: false }))
        toast.error(data.error || 'Login failed')
        throw new Error(data.error || 'Login failed')
      }
    } catch (error) {
      setState(prev => ({ ...prev, isLoading: false }))
      const message = error instanceof Error ? error.message : 'Login failed'
      toast.error(message)
      throw error
    }
  }

  const register = async (username: string, email: string, password: string) => {
    setState(prev => ({ ...prev, isLoading: true }))
    
    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, email, password }),
      })

      const data = await response.json()

      if (response.ok && data.success) {
        const { user, token, refreshToken } = data.data
        
        localStorage.setItem('auth_token', token)
        localStorage.setItem('refresh_token', refreshToken)
        
        setState({
          user,
          token,
          refreshToken,
          isLoading: false,
          isAuthenticated: true,
        })

        toast.success(`Welcome to AI Dungeon Arena, ${user.username}!`)
        router.push('/dashboard')
      } else {
        setState(prev => ({ ...prev, isLoading: false }))
        toast.error(data.error || 'Registration failed')
        throw new Error(data.error || 'Registration failed')
      }
    } catch (error) {
      setState(prev => ({ ...prev, isLoading: false }))
      const message = error instanceof Error ? error.message : 'Registration failed'
      toast.error(message)
      throw error
    }
  }

  const logout = useCallback(async () => {
    try {
      if (state.token) {
        await fetch(`${API_BASE_URL}/auth/logout`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${state.token}`,
            'Content-Type': 'application/json',
          },
        })
      }
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      clearAuthData()
      toast.success('Logged out successfully')
      router.push('/')
    }
  }, [state.token, router])

  const updateProfile = async (updates: Partial<User['profile']>) => {
    if (!state.token) throw new Error('Not authenticated')

    setState(prev => ({ ...prev, isLoading: true }))

    try {
      const response = await fetch(`${API_BASE_URL}/auth/profile`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${state.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ profile: updates }),
      })

      const data = await response.json()

      if (response.ok && data.success) {
        setState(prev => ({
          ...prev,
          user: prev.user ? {
            ...prev.user,
            profile: { ...prev.user.profile, ...updates }
          } : null,
          isLoading: false,
        }))
        
        toast.success('Profile updated successfully')
      } else {
        setState(prev => ({ ...prev, isLoading: false }))
        toast.error(data.error || 'Profile update failed')
        throw new Error(data.error || 'Profile update failed')
      }
    } catch (error) {
      setState(prev => ({ ...prev, isLoading: false }))
      const message = error instanceof Error ? error.message : 'Profile update failed'
      toast.error(message)
      throw error
    }
  }

  return {
    ...state,
    login,
    register,
    logout,
    updateProfile,
    refreshTokens: () => state.refreshToken ? refreshTokens(state.refreshToken) : Promise.resolve(),
  }
}