export enum Role {
  USER = 'user',
  MODEL = 'model',
}

export interface Message {
  id: string;
  role: Role;
  content: string;
  isStreaming?: boolean;
  timestamp: number;
}

export interface UsageData {
  name: string;
  tokens: number;
}

export interface ChatState {
  messages: Message[];
  isLoading: boolean;
  error: string | null;
  tokenUsage: UsageData[];
}
