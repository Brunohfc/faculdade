/**
 * Configuração da URL do backend Spring Boot.
 * Altere para o endereço do seu servidor.
 * Em dispositivos físicos via Expo Go, use o IP da máquina.
 */
export const API_BASE_URL = 'http://localhost:8080';

export const DEFAULT_LOCATION = {
  latitude: -16.3281,
  longitude: -48.9530,
} as const;

export const DEFAULT_RADIUS_KM = 5;
export const RADIUS_OPTIONS = [1, 5, 10, 25, 50] as const;
