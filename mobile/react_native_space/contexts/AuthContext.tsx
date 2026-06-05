import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from 'react';
import { loginAdmin as apiLogin } from '../services/api';
import { saveSecure, getSecure, deleteSecure } from '../utils/storage';

interface AuthState {
  token: string | null;
  username: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

interface AuthContextType extends AuthState {
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  token: null,
  username: null,
  isAuthenticated: false,
  isLoading: true,
  login: async () => {},
  logout: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    token: null,
    username: null,
    isAuthenticated: false,
    isLoading: true,
  });

  useEffect(() => {
    loadStoredToken();
  }, []);

  async function loadStoredToken() {
    try {
      const token = await getSecure('admin_token');
      const user = await getSecure('admin_username');
      if (token) {
        setState({
          token,
          username: user ?? null,
          isAuthenticated: true,
          isLoading: false,
        });
        return;
      }
    } catch {}
    setState((prev) => ({ ...prev, isLoading: false }));
  }

  const login = useCallback(
    async (username: string, password: string) => {
      const response = await apiLogin(username, password);
      const token = response?.token ?? '';
      const user = response?.username ?? username;
      await saveSecure('admin_token', token);
      await saveSecure('admin_username', user);
      setState({
        token,
        username: user,
        isAuthenticated: true,
        isLoading: false,
      });
    },
    [],
  );

  const logout = useCallback(async () => {
    try {
      await deleteSecure('admin_token');
      await deleteSecure('admin_username');
    } catch {}
    setState({
      token: null,
      username: null,
      isAuthenticated: false,
      isLoading: false,
    });
  }, []);

  return (
    <AuthContext.Provider value={{ ...state, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
