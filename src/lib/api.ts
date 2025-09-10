import axios from 'axios';

// Базовый URL для API Marzban
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://qmvpn.ru';

// Константа для включения/отключения подробного логирования
const DEBUG_MODE = true;

// Функция для логирования в режиме отладки
function debugLog(...args: any[]): void {
  if (DEBUG_MODE) {
    console.log('[API DEBUG]', ...args);
  }
}

// Интерфейсы для типов данных API
export interface User {
  username: string;
  proxies: Record<string, { enabled: boolean; settings: Record<string, unknown> }>;
  inbounds: Record<string, string[]>;
  expire: number | null;
  data_limit: number | null;
  data_limit_reset_strategy: string;
  used_traffic: number;
  lifetime_used_traffic: number;
  status: 'active' | 'disabled' | 'limited' | 'expired' | 'on_hold';
  created_at: string;
  links: string[];
  subscription_url: string;
  note: string | null;
  sub_updated_at: string | null;
  sub_last_user_agent: string | null;
  online_at: string | null;
  on_hold_expire_duration: number | null;
  on_hold_timeout: string | null;
  excluded_inbounds: Record<string, unknown>;
  // Для обратной совместимости
  data_usage?: number;
}

export interface UserCreate {
  username: string;
  proxies?: Record<string, Record<string, unknown>>;
  inbounds?: Record<string, string[]>;
  expire?: number | null;
  data_limit?: number | null;
  note?: string | null;
  status?: 'active' | 'disabled' | 'limited' | 'expired' | 'on_hold';
}

export interface UserModify {
  proxies?: Record<string, Record<string, unknown>>;
  inbounds?: Record<string, string[]>;
  expire?: number | null;
  data_limit?: number | null;
  note?: string | null;
  status?: 'active' | 'disabled' | 'limited' | 'expired' | 'on_hold';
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

  // Метод для проверки, является ли пользователь администратором
  isAdmin(username: string): boolean {
    // Список администраторов
    const adminUsernames = ['admin', 'admin2', 'root'];
    // Специальные Telegram ID администраторов
    const adminTelegramIds = [760360583];
    
    // Проверка по имени пользователя
    if (adminUsernames.includes(username)) {
      debugLog(`Пользователь ${username} определен как администратор по имени пользователя`);
      return true;
    }
    
    // Если пользователь представляет собой числовой ID
    const userId = Number(username);
    if (!isNaN(userId) && adminTelegramIds.includes(userId)) {
      debugLog(`Пользователь с ID ${userId} определен как администратор по Telegram ID`);
      return true;
    }
    
    debugLog(`Пользователь ${username} не является администратором`);
    return false;
  }

  // Метод для авторизации в зависимости от типа пользователя
  async login(username: string, password: string = ''): Promise<boolean> {
    try {
      debugLog('Вход в систему:', username);
      
      // Проверка, является ли пользователь администратором
      const isUserAdmin = this.isAdmin(username);
      
      if (isUserAdmin) {
        // Для администратора выполняем полную авторизацию через API
        debugLog('Авторизация администратора:', username);
        return await this.autoLogin(username);
      } else {
        // Для обычного пользователя не выполняем авторизацию в Marzban
        // а просто устанавливаем флаг успешной авторизации локально
        debugLog('Авторизация обычного пользователя (без входа в Marzban):', username);
        
        // Сохраняем имя пользователя для последующих запросов
        if (typeof window !== 'undefined') {
          localStorage.setItem('current_username', username);
          
          // Создаем простой токен для обычных пользователей, чтобы сохранить состояние авторизации
          const userToken = btoa(`user_auth_${username}_${Date.now()}`);
          this.token = userToken;
          localStorage.setItem('marzban_token', this.token);
          debugLog('Создан и сохранен токен авторизации для обычного пользователя');
        }
        
        return true;
      }
    } catch (error) {
      console.error('Login error:', error);
      debugLog('Ошибка входа в систему:', error);
      return false;
    }
  }

  // Метод для автоматической авторизации пользователей без пароля
  // Используется только для Telegram Mini App с проверкой безопасности
  async autoLogin(username: string): Promise<boolean> {
    try {
      debugLog('Запуск autoLogin для пользователя:', username);
      
      // Получаем учетные данные администратора из переменных окружения
      const adminUsername = process.env.NEXT_PUBLIC_ADMIN_USERNAME || 'admin2';
      const adminPassword = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || 'admin';
      debugLog('Используемые учетные данные админа:', adminUsername, '/', '*'.repeat(adminPassword.length));
      
      // Сначала пробуем выполнить запрос на получение токена администратора
      if (username === 'admin' || username === 'admin2') {
        debugLog('Выполняем авторизацию администратора');
        // Создаем объект FormData для отправки данных формы
        const formData = new URLSearchParams();
        formData.append('username', adminUsername);
        formData.append('password', adminPassword);
        
        debugLog('Отправляем запрос на получение токена:', `${API_BASE_URL}/api/admin/token`);
        const response = await axios.post(
          `${API_BASE_URL}/api/admin/token`, 
          formData.toString(),
          {
            headers: {
              'Content-Type': 'application/x-www-form-urlencoded',
            },
          }
        );

        if (response.data.access_token) {
          debugLog('Успешное получение токена для админа, длина:', response.data.access_token.length);
          this.token = response.data.access_token;
          if (typeof window !== 'undefined') {
            localStorage.setItem('marzban_token', this.token || '');
          }
          debugLog('Admin auth successful');
          return true;
        } else {
          debugLog('Не получен access_token в ответе:', response.data);
          return false;
        }
      }
      
      // Для обычных пользователей используем альтернативный метод авторизации
      // В данном случае эмулируем вход через токен доступа для пользователей
      try {
        debugLog('Получение токена админа для авторизации пользователя:', username);
        // Сначала получаем токен админа для выполнения действий от имени системы
        const formData = new URLSearchParams();
        formData.append('username', adminUsername);
        formData.append('password', adminPassword);
        
        debugLog('Отправляем запрос на получение токена админа');
        const adminResponse = await axios.post(
          `${API_BASE_URL}/api/admin/token`, 
          formData.toString(),
          {
            headers: {
              'Content-Type': 'application/x-www-form-urlencoded',
            },
          }
        );
        
        if (adminResponse.data.access_token) {
          const adminToken = adminResponse.data.access_token;
          debugLog('Получен токен админа, длина:', adminToken.length);
          
          // Проверяем, что пользователь существует
          try {
            debugLog('Проверяем существование пользователя:', username);
            const userCheckResponse = await axios.get(`${API_BASE_URL}/api/user/${username}`, {
              headers: {
                Authorization: `Bearer ${adminToken}`
              }
            });
            
            if (userCheckResponse.status === 200) {
              debugLog('Пользователь найден, устанавливаем токен');
              // Пользователь существует, устанавливаем токен администратора
              // (в реальном приложении следует использовать токен пользователя)
              this.token = adminToken;
              if (typeof window !== 'undefined') {
                localStorage.setItem('marzban_token', this.token || '');
              }
              debugLog('Created auth token for user', username);
              return true;
            } else {
              debugLog('Ошибка проверки пользователя, статус:', userCheckResponse.status);
            }
          } catch (userCheckError) {
            console.error(`[AUTO LOGIN] User ${username} not found:`, userCheckError);
            debugLog('Ошибка при проверке пользователя:', userCheckError);
            return false;
          }
        } else {
          debugLog('Не получен токен админа в ответе:', adminResponse.data);
        }
      } catch (adminAuthError) {
        console.error('[AUTO LOGIN] Admin auth failed:', adminAuthError);
        debugLog('Ошибка авторизации админа:', adminAuthError);
      }

      // Если все методы авторизации не сработали, создаем временный токен
      // В рабочей системе это должно быть заменено на реальную авторизацию
      debugLog('Используем запасной метод создания токена');
      console.warn('[AUTO LOGIN] Using fallback token generation');
      const token = btoa(`telegram_auth_${username}_${Date.now()}`);
      this.token = token;
      
      if (typeof window !== 'undefined') {
        localStorage.setItem('marzban_token', this.token || '');
      }
      
      debugLog('Создан запасной токен для пользователя:', username);
      console.log(`[AUTO LOGIN] Created fallback token for ${username}`);
      return true;
    } catch (error) {
      console.error('Auto login error:', error);
      debugLog('Ошибка автологина:', error);
      return false;
    }
  }

  // Метод для проверки авторизации
  isAuthenticated(): boolean {
    if (!this.token && typeof window !== 'undefined') {
      const storedToken = localStorage.getItem('marzban_token');
      if (storedToken) {
        debugLog('Восстановлен токен из localStorage, длина:', storedToken.length);
        this.token = storedToken;
        return true;
      }
      debugLog('Токен не найден в localStorage');
      return false;
    }
    const isAuth = !!this.token;
    if (isAuth) {
      debugLog('Токен существует в памяти, длина:', this.token?.length);
    } else {
      debugLog('Токен отсутствует в памяти');
    }
    return isAuth;
  }

  // Метод для выхода
  logout(): void {
    this.token = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('marzban_token');
    }
  }

  // Получение заголовков для запросов
  private getHeaders() {
    const headers = {
      'Authorization': `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    };
    debugLog('Сформированы заголовки для запроса:', {
      Authorization: this.token ? `Bearer ${this.token.substring(0, 5)}...` : 'отсутствует',
      'Content-Type': headers['Content-Type']
    });
    return headers;
  }

  // Метод для получения пользователя по имени
  async getUser(username: string): Promise<User> {
    try {
      debugLog('Запрос данных пользователя:', username);
      if (!this.isAuthenticated()) {
        debugLog('Попытка получения данных пользователя без авторизации');
        throw new Error('Not authenticated');
      }

      debugLog('Отправка запроса /api/user с токеном');
      const response = await axios.get(`${API_BASE_URL}/api/user/${username}`, {
        headers: this.getHeaders()
      });

      debugLog('Получены данные пользователя:', username);
      return response.data;
    } catch (error) {
      console.error('Get user error:', error);
      debugLog('Ошибка при получении данных пользователя:', error);
      
      // Попытка повторной авторизации при ошибке 401
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        debugLog('Ошибка 401 при получении данных пользователя, попытка повторной авторизации');
        
        try {
          // Очистка текущего токена
          this.token = null;
          if (typeof window !== 'undefined') {
            localStorage.removeItem('marzban_token');
          }
          
          // Повторная авторизация с административными правами
          const adminUsername = process.env.NEXT_PUBLIC_ADMIN_USERNAME || 'admin2';
          debugLog('Попытка повторной авторизации как:', adminUsername);
          const autoLoginSuccess = await this.autoLogin(adminUsername);
          
          if (autoLoginSuccess) {
            debugLog('Успешная повторная авторизация, повторяем запрос данных пользователя');
            
            // Повторный запрос данных пользователя
            const retryResponse = await axios.get(`${API_BASE_URL}/api/user/${username}`, {
              headers: this.getHeaders()
            });
            
            debugLog('Получены данные пользователя после повторной авторизации');
            return retryResponse.data;
          } else {
            debugLog('Не удалось выполнить повторную авторизацию');
          }
        } catch (retryError) {
          debugLog('Ошибка при повторной авторизации:', retryError);
        }
      }
      
      throw error;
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
  async createUser(userData: UserCreate, telegramIdOrPassword?: number | string, password?: string): Promise<User | null> {
    try {
      // Определяем параметры в зависимости от типа второго аргумента
      let telegramId: number | undefined;
      let userPassword: string | undefined;
      
      if (typeof telegramIdOrPassword === 'number') {
        telegramId = telegramIdOrPassword;
        userPassword = password;
      } else if (typeof telegramIdOrPassword === 'string') {
        userPassword = telegramIdOrPassword;
      }

      // Если передан telegram ID, добавляем его в заметку
      if (telegramId) {
        const notePrefix = userData.note ? `${userData.note}, ` : '';
        userData.note = `${notePrefix}telegram_id:${telegramId}`;
      }

      // Подготавливаем данные для отправки
      const requestData: any = { ...userData };
      if (userPassword) {
        requestData.password = userPassword;
      }

      const response = await axios.post(`${API_BASE_URL}/api/user`, requestData, {
        headers: this.getHeaders(),
      });
      return response.data;
    } catch (error) {
      console.error('Error creating user:', error);
      return null;
    }
  }

  // Метод для обновления информации о пользователе
  async updateUser(username: string, userData: Partial<User>): Promise<User> {
    if (!this.isAuthenticated()) {
      throw new Error('Not authenticated');
    }

    try {
      const response = await axios.put(
        `${API_BASE_URL}/api/user/${username}`, 
        userData,
        {
          headers: {
            Authorization: `Bearer ${this.token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return response.data;
    } catch (error) {
      console.error('Update user error:', error);
      throw error;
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
      debugLog('Запрос статистики системы');
      if (!this.isAuthenticated()) {
        debugLog('Попытка запроса статистики без авторизации');
        return null;
      }
      
      debugLog('Отправка запроса /api/system с токеном');
      const response = await axios.get(`${API_BASE_URL}/api/system`, {
        headers: this.getHeaders(),
      });
      debugLog('Получен ответ со статистикой:', response.status);
      return response.data;
    } catch (error) {
      console.error('Error fetching system stats:', error);
      debugLog('Ошибка при получении статистики:', error);
      // Если ошибка 401, нужно очистить токен
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        debugLog('Ошибка 401 - токен недействителен, очищаем');
        this.token = null;
        if (typeof window !== 'undefined') {
          localStorage.removeItem('marzban_token');
        }
      }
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

  // Метод для получения информации о подписке пользователя без авторизации
  async getUserSubscriptionInfo(username: string): Promise<User | null> {
    try {
      debugLog('Запрос данных подписки для пользователя:', username);
      
      // Проверяем, есть ли уже токен
      if (this.token) {
        debugLog('Используем существующий токен для запроса данных');
        try {
          // Пробуем использовать текущий токен
          const userResponse = await axios.get(`${API_BASE_URL}/api/user/${username}`, {
            headers: {
              Authorization: `Bearer ${this.token}`
            }
          });
          
          if (userResponse.status === 200) {
            debugLog('Успешно получены данные пользователя с существующим токеном');
            return userResponse.data;
          }
        } catch (tokenError) {
          debugLog('Существующий токен не сработал, пробуем получить новый');
        }
      }
      
      // Получаем учетные данные администратора из переменных окружения
      const adminUsername = process.env.NEXT_PUBLIC_ADMIN_USERNAME || 'admin2';
      const adminPassword = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || 'admin';
      
      // Создаем временную авторизацию администратора для доступа к данным
      const formData = new URLSearchParams();
      formData.append('username', adminUsername);
      formData.append('password', adminPassword);
      
      debugLog('Получение временного токена администратора для запроса данных');
      const adminResponse = await axios.post(
        `${API_BASE_URL}/api/admin/token`, 
        formData.toString(), 
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        }
      );
      
      if (!adminResponse.data.access_token) {
        debugLog('Не удалось получить токен администратора для запроса данных');
        return null;
      }
      
      const adminToken = adminResponse.data.access_token;
      debugLog('Получен временный токен администратора, запрос данных пользователя');
      
      // Запрос данных пользователя с помощью токена администратора
      const userResponse = await axios.get(`${API_BASE_URL}/api/user/${username}`, {
        headers: {
          Authorization: `Bearer ${adminToken}`
        }
      });
      
      if (userResponse.status === 200) {
        debugLog('Успешно получены данные пользователя');
        return userResponse.data;
      } else {
        debugLog('Не удалось получить данные пользователя, статус:', userResponse.status);
        return null;
      }
    } catch (error) {
      console.error('Error fetching user subscription data:', error);
      debugLog('Ошибка при запросе данных подписки:', error);
      return null;
    }
  }
}

// Экспортируем экземпляр API
export const marzbanAPI = new MarzbanAPI();