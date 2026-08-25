import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { StorageService } from '../services/storageService';
import { INITIAL_USERS } from '../data/mockData';

interface AuthContextType {
  currentUser: User;
  switchUserRole: (role: UserRole) => void;
  login: (email: string, role?: UserRole) => boolean;
  logout: () => void;
  updateCurrentUser: (userData: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User>(() => {
    StorageService.init();
    return StorageService.getCurrentUser();
  });

  useEffect(() => {
    StorageService.init();
  }, []);

  const switchUserRole = (role: UserRole) => {
    const matchingUser = INITIAL_USERS.find(u => u.role === role) || {
      id: `usr-${role}-${Date.now()}`,
      name: role === 'super_admin' ? 'Super Administrator' : role === 'hr_admin' ? 'HR Recruiter' : role === 'selection_committee' ? 'Committee Member' : 'Candidate Applicant',
      email: `${role}@dypiu.ac.in`,
      role,
      status: 'Active',
      createdAt: '2026-01-01'
    };
    setCurrentUser(matchingUser);
    StorageService.setCurrentUser(matchingUser);
  };

  const login = (email: string, role: UserRole = 'applicant') => {
    const users = StorageService.getUsers();
    let user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (!user) {
      user = {
        id: `usr-${Date.now()}`,
        name: email.split('@')[0].replace('.', ' ').toUpperCase(),
        email,
        role,
        status: 'Active',
        createdAt: new Date().toISOString().split('T')[0]
      };
      StorageService.createUser(user, user);
    }
    
    setCurrentUser(user);
    StorageService.setCurrentUser(user);
    return true;
  };

  const logout = () => {
    const guestApplicant: User = {
      id: 'usr-guest',
      name: 'Guest Applicant',
      email: 'guest@dypiu.ac.in',
      role: 'applicant',
      status: 'Active',
      createdAt: '2026-01-01'
    };
    setCurrentUser(guestApplicant);
    StorageService.setCurrentUser(guestApplicant);
  };

  const updateCurrentUser = (userData: Partial<User>) => {
    const updated = { ...currentUser, ...userData };
    setCurrentUser(updated);
    StorageService.setCurrentUser(updated);
  };

  return (
    <AuthContext.Provider value={{ currentUser, switchUserRole, login, logout, updateCurrentUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
