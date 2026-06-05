import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_RADIUS_KM } from '../constants/config';

interface SettingsContextType {
  radiusKm: number;
  setRadiusKm: (value: number) => void;
}

const SettingsContext = createContext<SettingsContextType>({
  radiusKm: DEFAULT_RADIUS_KM,
  setRadiusKm: () => {},
});

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [radiusKm, setRadiusState] = useState(DEFAULT_RADIUS_KM);

  useEffect(() => {
    loadRadius();
  }, []);

  async function loadRadius() {
    try {
      const stored = await AsyncStorage.getItem('search_radius');
      if (stored) {
        const parsed = parseInt(stored, 10);
        if (!isNaN(parsed) && parsed > 0) {
          setRadiusState(parsed);
        }
      }
    } catch {}
  }

  const setRadiusKm = useCallback((value: number) => {
    setRadiusState(value);
    AsyncStorage.setItem('search_radius', String(value)).catch(() => {});
  }, []);

  return (
    <SettingsContext.Provider value={{ radiusKm, setRadiusKm }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  return useContext(SettingsContext);
}
