import axios from 'axios';

// Базовый URL для API Marzban
const API_BASE_URL = 'https://qmvpn.ru';

// Интерфейсы для типов данных API
export interface User {
  username: string;
  proxies: Record<string, { enabled: boolean; settings: Record<string, unknown> }>;
  inbounds: Record<string, string[]>;
  expire: number | null;
  data_limit: number | null;
  data_usage: number;
  status: 'active' | 'disabled' | 'limited' | 'expired';
  created_at: string;
  links: string[];
  subscription_url: string;
  note: string | null;
}

export interface UserCreate {
  username: string;
  proxies?: Record<string, Record<string, unknown>>;
  inbounds?: Record<string, string[]>;
  expire?: number | null;
  data_limit?: number | null;
  note?: string | null;
  status?: 'active' | 'disabled' | 'limited' | 'expired';
}

export interface UserModify {
  proxies?: Record<string, Record<string, unknown>>;
  inbounds?: Record<string, string[]>;
  expire?: number | null;
  data_limit?: number | null;
  note?: string | null;
  status?: 'active' | 'disabled' | 'limited' | 'expired';
}

export interface AdminUser {
  username: string;
  is_sudo: boolean;
  created_at: string;
}

export interface SystemStats {
  mem_total: number;
  mem_used: number;
  cpu_cores: number;
  cpu_usage: number;
  total_user: number;
  users_active: number;
  incoming_bandwidth: number;
  outgoing_bandwidth: number;
  incoming_bandwidth_speed: number;
  outgoing_bandwidth_speed: number;
}

export interface NodeStats {
  uptime: number;
  last_check_at: string;
  status: 'connected' | 'disconnected';
  mem_total: number;
  mem_used: number;
  cpu_cores: number;
  cpu_usage: number;
  total_user: number;
  users_active: number;
  incoming_bandwidth: number;
  outgoing_bandwidth: number;
  incoming_bandwidth_speed: number;
  outgoing_bandwidth_speed: number;
}

export interface Node {
  id: number;
  name: string;
  address: string;
  port: number;
  status: 'connected' | 'disconnected';
  xray_version: string;
  created_at: string;
  stats: NodeStats;
}

export interface Inbound {
  tag: string;
  protocol: string;
  network: string;
  tls: string;
  port: number;
  address: string;
  settings: Record<string, unknown>;
}

// Класс для работы с API
export class MarzbanAPI {
  private token: string | null = null;

  // Метод для авторизации
  async login(username: string, password: string): Promise<boolean> {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/admin/token`, {
        username,
        password,
      }, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      });

      if (response.data.access_token) {
        this.token = response.data.access_token;
        localStorage.setItem('marzban_token', this.token || '');
        return true;
      }
      return false;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  }

  // Метод для проверки авторизации
  isAuthenticated(): boolean {
    if (!this.token) {
      const storedToken = localStorage.getItem('marzban_token');
      if (storedToken) {
        this.token = storedToken;
        return true;
      }
      return false;
    }
    return true;
  }

  // Метод для выхода
  logout(): void {
    this.token = null;
    localStorage.removeItem('marzban_token');
  }

  // Получение заголовков для запросов
  private getHeaders() {
    return {
      'Authorization': `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    };
  }

  // Получение пользователя по имени пользователя
  async getUser(username: string): Promise<User | null> {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/user/${username}`, {
        headers: this.getHeaders(),
      });
      return response.data;
    } catch (error) {
      console.error(`Error fetching user ${username}:`, error);
      return null;
    }
  }

  // Получение всех пользователей
  async getUsers(offset: number = 0, limit: number = 10, status?: string): Promise<{ users: User[], total: number } | null> {
    try {
      let url = `${API_BASE_URL}/api/users?offset=${offset}&limit=${limit}`;
      if (status) {
        url += `&status=${status}`;
      }
      
      const response = await axios.get(url, {
        headers: this.getHeaders(),
      });
      
      return {
        users: response.data.users,
        total: response.data.total,
      };
    } catch (error) {
      console.error('Error fetching users:', error);
      return null;
    }
  }

  // Создание нового пользователя
  async createUser(userData: UserCreate): Promise<User | null> {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/user`, userData, {
        headers: this.getHeaders(),
      });
      return response.data;
    } catch (error) {
      console.error('Error creating user:', error);
      return null;
    }
  }

  // Обновление пользователя
  async updateUser(username: string, userData: UserModify): Promise<User | null> {
    try {
      const response = await axios.put(`${API_BASE_URL}/api/user/${username}`, userData, {
        headers: this.getHeaders(),
      });
      return response.data;
    } catch (error) {
      console.error(`Error updating user ${username}:`, error);
      return null;
    }
  }

  // Удаление пользователя
  async deleteUser(username: string): Promise<boolean> {
    try {
      await axios.delete(`${API_BASE_URL}/api/user/${username}`, {
        headers: this.getHeaders(),
      });
      return true;
    } catch (error) {
      console.error(`Error deleting user ${username}:`, error);
      return false;
    }
  }

  // Получение статистики системы
  async getSystemStats(): Promise<SystemStats | null> {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/system`, {
        headers: this.getHeaders(),
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching system stats:', error);
      return null;
    }
  }

  // Получение списка нод
  async getNodes(): Promise<Node[] | null> {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/nodes`, {
        headers: this.getHeaders(),
      });
      return response.data.nodes;
    } catch (error) {
      console.error('Error fetching nodes:', error);
      return null;
    }
  }

  // Получение списка входящих соединений
  async getInbounds(): Promise<Inbound[] | null> {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/inbounds`, {
        headers: this.getHeaders(),
      });
      return response.data.inbounds;
    } catch (error) {
      console.error('Error fetching inbounds:', error);
      return null;
    }
  }

  // Сброс трафика пользователя
  async resetUserDataUsage(username: string): Promise<boolean> {
    try {
      await axios.post(`${API_BASE_URL}/api/user/${username}/reset`, {}, {
        headers: this.getHeaders(),
      });
      return true;
    } catch (error) {
      console.error(`Error resetting data usage for user ${username}:`, error);
      return false;
    }
  }
}

// Экспортируем экземпляр API
export const marzbanAPI = new MarzbanAPI();