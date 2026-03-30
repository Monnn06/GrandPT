import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<User | null>;
  register: (userData: Omit<User, 'id' | 'createdAt'>) => Promise<User>;
  logout: () => void;
  updateCurrentUser: (user: User) => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check if a user is already logged in when the app starts
  useEffect(() => {
    const checkLogin = async () => {
      const storedUserId = localStorage.getItem('currentUserId');
      if (storedUserId) {
        try {
          const res = await fetch(`http://localhost/social-api/get_user.php?id=${storedUserId}`);
          const data = await res.json();
          if (data.user) {
            setUser(data.user);
          } else {
            localStorage.removeItem('currentUserId');
          }
        } catch (error) {
          console.error("Failed to restore session", error);
        }
      }
      setIsLoading(false);
    };

    checkLogin();
  }, []);

  const login = async (email: string, password: string): Promise<User | null> => {
    const res = await fetch('http://localhost/social-api/login.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    
    const data = await res.json();
    
    if (data.error) {
      throw new Error(data.error);
    }

    if (data.user) {
      setUser(data.user);
      localStorage.setItem('currentUserId', data.user.id);
      return data.user;
    }
    
    return null;
  };

  const register = async (userData: Omit<User, 'id' | 'createdAt'>): Promise<User> => {
    const res = await fetch('http://localhost/social-api/register.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });
    
    const data = await res.json();
    
    if (data.error) {
      throw new Error(data.error);
    }

    if (data.user) {
      setUser(data.user);
      localStorage.setItem('currentUserId', data.user.id);
      return data.user;
    }
    
    throw new Error('Registration failed');
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('currentUserId');
  };

  const updateCurrentUser = (updatedUser: User) => {
    setUser(updatedUser);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, updateCurrentUser, isLoading }}>
      {/* We prevent the app from rendering until we finish checking if the user is logged in */}
      {!isLoading && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}