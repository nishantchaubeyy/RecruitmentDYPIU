import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { StorageService } from '../services/storageService';
import { INITIAL_USERS, GUEST_USER, hashPassword } from '../data/mockData';

const SANDBOX_MODE = import.meta.env.VITE_SANDBOX_MODE === 'true';

interface AuthResult {
  ok: boolean;
  reason?: string;
  user?: User;
}

interface RegisterInput {
  name: string;
  email: string;
  phone?: string;
  password: string;
}

interface AuthContextType {
  currentUser: User;
  isAuthenticated: boolean;
  isSandbox: boolean;
  /** Sandbox-only persona switch. No-op outside sandbox mode. */
  switchUserRole: (role: UserRole) => void;
  /** Validate credentials and, if a role is given, require it to match the account. */
  login: (email: string, password: string, requiredRole?: UserRole) => AuthResult;
  /** Create a new applicant account (returns the verification code for the demo). */
  register: (input: RegisterInput) => AuthResult & { verificationCode?: string };
  /** Confirm an email verification code. */
  verifyEmail: (code: string) => AuthResult;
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

  const isAuthenticated = !currentUser.isGuest;

  const persist = (user: User) => {
    setCurrentUser(user);
    StorageService.setCurrentUser(user);
  };

  const switchUserRole = (role: UserRole) => {
    if (!SANDBOX_MODE) return; // Persona switching is a sandbox-only affordance.
    const matchingUser = INITIAL_USERS.find(u => u.role === role);
    if (!matchingUser) return;
    persist(matchingUser);
    StorageService.logLogin(matchingUser);
  };

  const login = (email: string, password: string, requiredRole?: UserRole): AuthResult => {
    const result = StorageService.authenticate(email, password);
    if (!result.ok) return { ok: false, reason: result.reason };

    const user = result.user;
    if (requiredRole && user.role !== requiredRole) {
      return { ok: false, reason: `This account is not authorized for the "${requiredRole.replace('_', ' ')}" portal.` };
    }
    if (user.role === 'applicant' && user.emailVerified === false) {
      return { ok: false, reason: 'Please verify your email address before signing in.' };
    }

    persist(user);
    StorageService.logLogin(user);
    return { ok: true, user };
  };

  const register = (input: RegisterInput): AuthResult & { verificationCode?: string } => {
    const existing = StorageService.getUserByEmail(input.email);
    if (existing) return { ok: false, reason: 'An account with this email already exists. Please sign in.' };

    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    const newUser = StorageService.createUser(
      {
        name: input.name,
        email: input.email,
        phone: input.phone,
        role: 'applicant',
        passwordHash: hashPassword(input.password),
        emailVerified: false,
        verificationCode
      } as Omit<User, 'id' | 'createdAt' | 'status'>,
      // The registrant is the actor for the audit entry.
      { ...GUEST_USER, name: input.name, email: input.email }
    );

    // Sign the user in but keep them unverified until the code is confirmed.
    persist(newUser);
    return { ok: true, user: newUser, verificationCode };
  };

  const verifyEmail = (code: string): AuthResult => {
    if (currentUser.isGuest) return { ok: false, reason: 'No account is currently signed in.' };
    if (!code.trim()) return { ok: false, reason: 'Enter the 6-digit verification code.' };
    if (currentUser.verificationCode && code.trim() !== currentUser.verificationCode) {
      return { ok: false, reason: 'Incorrect verification code. Please try again.' };
    }
    const updated: User = { ...currentUser, emailVerified: true, verificationCode: undefined };
    StorageService.updateUser(currentUser.id, { emailVerified: true, verificationCode: undefined });
    persist(updated);
    StorageService.logLogin(updated);
    return { ok: true, user: updated };
  };

  const logout = () => {
    StorageService.logLogout(currentUser);
    persist(GUEST_USER);
  };

  const updateCurrentUser = (userData: Partial<User>) => {
    const updated = { ...currentUser, ...userData };
    setCurrentUser(updated);
    StorageService.setCurrentUser(updated);
    if (!updated.isGuest) {
      StorageService.updateUser(updated.id, userData);
      StorageService.logAction({
        userId: updated.id,
        userName: updated.name,
        userRole: updated.role,
        action: 'PROFILE_UPDATED',
        resource: 'USER',
        resourceId: updated.id,
        details: 'User updated their own profile details'
      });
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthenticated,
        isSandbox: SANDBOX_MODE,
        switchUserRole,
        login,
        register,
        verifyEmail,
        logout,
        updateCurrentUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
