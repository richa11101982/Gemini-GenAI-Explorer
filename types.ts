export enum AppMode {
  CHAT = 'CHAT',
  VISION = 'VISION',
  SEARCH = 'SEARCH',
}

export interface GroundingSource {
  uri: string;
  title: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
  isLoading?: boolean;
  image?: string; // Base64 string for vision mode
  groundingSources?: GroundingSource[];
}

export interface UserConfig {
  temperature: number;
  topP: number;
}

export const DEFAULT_CONFIG: UserConfig = {
  temperature: 0.7,
  topP: 0.95,
};
