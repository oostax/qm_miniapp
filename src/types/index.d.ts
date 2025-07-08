// Типы для API Marzban VPN
export interface User {
  username: string;
  proxies: {
    vmess?: any;
    vless?: any;
    trojan?: any;
    shadowsocks?: any;
    [key: string]: any;
  };
  expire: number | null; // Timestamp или null для бессрочных
  data_limit: number | null; // В байтах или null для безлимитных
  data_usage: number;
  status: string; // "active", "disabled", etc
  note?: string | null;
  subscription_url?: string;
  created_at: string;
  links?: string[];
  excluded_inbounds?: string[];
}

// Тип для пользователя Telegram
export interface TelegramUser {
  id: number;
  username?: string;
  first_name?: string;
  last_name?: string;
  language_code?: string;
  is_premium?: boolean;
  [key: string]: any;
}

export interface SystemStats {
  users_active: number;
  users_total: number;
  incoming_bandwidth: number;
  outgoing_bandwidth: number;
  total_bandwidth: number;
  daily_bandwidth?: { date: string; usage: number }[];
}

export interface UserModify {
  proxies?: {
    vmess?: any;
    vless?: any;
    trojan?: any;
    shadowsocks?: any;
    [key: string]: any;
  };
  expire?: number;
  data_limit?: number;
  status?: string;
  note?: string;
  subscription_url?: string;
  links?: string[];
  excluded_inbounds?: string[];
}

export interface CreateUserData {
  username: string;
  proxies: {
    vmess?: any;
    vless?: any;
    trojan?: any;
    shadowsocks?: any;
    [key: string]: any;
  };
  expire?: number | null;
  data_limit?: number | null;
  status?: string;
  note?: string;
  subscription_url?: string;
  inbounds?: Record<string, any>;
} 