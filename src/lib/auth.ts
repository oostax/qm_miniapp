import axios from 'axios';
import { marzbanAPI, User, UserCreate } from './api';

// Интерфейсы для новой системы авторизации
export interface AuthBySubscriptionResult {
    success: boolean;
    user?: User;
    error?: string;
}

export interface TributePaymentData {
    amount: number;
    currency: string;
    description: string;
    telegramId: number;
    planType: string;
    duration: number; // в днях
}

export interface TributeWebhookData {
    payment_id: string;
    status: 'success' | 'failed' | 'pending';
    amount: number;
    currency: string;
    metadata?: {
        telegramId?: number;
        telegram_id?: number;
        planType?: string;
        plan_type?: string;
        duration?: number;
        [key: string]: any;
    };
    user_data?: {
        telegramId?: number;
        telegram_id?: number;
        planType?: string;
        plan_type?: string;
        duration?: number;
        [key: string]: any;
    };
    telegram_id?: number;
    user_id?: number;
}

// Класс для новой системы авторизации
export class AuthService {

    /**
     * Авторизация по уникальной ссылке подписки
     * Ищет пользователя по полной subscription_url через административный API
     */
    static async authenticateBySubscriptionUrl(subscriptionUrl: string): Promise<AuthBySubscriptionResult> {
        try {
            console.log('[AUTH] Попытка авторизации по ссылке подписки:', subscriptionUrl);

            // Ищем пользователя по полной subscription_url
            const userInfo = await this.findUserBySubscriptionUrl(subscriptionUrl);

            if (!userInfo) {
                return {
                    success: false,
                    error: 'Пользователь с такой ссылкой подписки не найден'
                };
            }

            console.log('[AUTH] Найден пользователь:', userInfo.username);

            // Авторизуем пользователя
            const loginSuccess = await marzbanAPI.autoLogin(userInfo.username);

            if (!loginSuccess) {
                return {
                    success: false,
                    error: 'Ошибка авторизации'
                };
            }

            console.log('[AUTH] Успешная авторизация по ссылке подписки');

            return {
                success: true,
                user: userInfo
            };

        } catch (error) {
            console.error('[AUTH] Ошибка авторизации по ссылке подписки:', error);
            return {
                success: false,
                error: 'Внутренняя ошибка авторизации'
            };
        }
    }

    /**
     * Поиск пользователя по Telegram ID с улучшенной логикой
     */
    static async findUserByTelegramId(telegramId: number): Promise<User | null> {
        try {
            console.log('[AUTH] Поиск пользователя по Telegram ID:', telegramId);

            // Авторизуемся как админ для поиска
            const adminUsername = process.env.NEXT_PUBLIC_ADMIN_USERNAME || 'admin2';
            await marzbanAPI.autoLogin(adminUsername);

            // Получаем всех пользователей
            const usersResult = await marzbanAPI.getUsers(0, 1000);

            if (!usersResult) {
                return null;
            }

            // Ищем пользователя по разным критериям:
            // 1. По Telegram ID в заметках
            let foundUser = usersResult.users.find(
                u => u.note && u.note.includes(`telegram_id:${telegramId}`)
            );

            // 2. По username равному Telegram ID (для старых пользователей)
            if (!foundUser) {
                foundUser = usersResult.users.find(
                    u => u.username === String(telegramId)
                );

                // Если нашли, обновляем заметку для будущих поисков
                if (foundUser) {
                    const currentNote = foundUser.note || '';
                    if (!currentNote.includes(`telegram_id:${telegramId}`)) {
                        const updatedNote = currentNote
                            ? `${currentNote}, telegram_id:${telegramId}`
                            : `telegram_id:${telegramId}`;

                        await marzbanAPI.updateUser(foundUser.username, { note: updatedNote });
                        console.log('[AUTH] Обновлена заметка пользователя с Telegram ID');
                    }
                }
            }

            return foundUser || null;

        } catch (error) {
            console.error('[AUTH] Ошибка поиска пользователя по Telegram ID:', error);
            return null;
        }
    }

    /**
     * Создание платежа через Tribute
     */
    static async createTributePayment(paymentData: TributePaymentData): Promise<string | null> {
        try {
            console.log('[TRIBUTE] Создание платежа:', paymentData);

            // Маппинг планов на названия товаров в Tribute
            const planMapping: { [key: number]: { name: string, duration: number } } = {
                30: { name: '1 месяц', duration: 30 },
                90: { name: '3 месяца', duration: 90 },
                180: { name: '6 месяцев', duration: 180 },
                365: { name: '1 год', duration: 365 }
            };

            // Определяем нужный план по длительности
            const targetPlan = planMapping[paymentData.duration] || planMapping[30];
            console.log('[TRIBUTE] Ищем товар для плана:', targetPlan);

            const tributeToken = process.env.TRIBUTE_API_TOKEN || '48382648-e9fe-4d99-badf-36973e60';

            console.log('[TRIBUTE] Получение списка товаров...');
            console.log('[TRIBUTE] Токен:', tributeToken ? 'установлен' : 'не установлен');

            // Получаем список товаров с правильным заголовком API-Key
            console.log('[TRIBUTE] Запрос к API с Api-Key заголовком...');
            const productsResponse = await axios.get('https://tribute.tg/api/v1/products', {
                headers: {
                    'Api-Key': tributeToken,
                    'Accept': '*/*'
                }
            });

            console.log('[TRIBUTE] Статус ответа списка товаров:', productsResponse.status);
            console.log('[TRIBUTE] Список товаров:', productsResponse.data);

            if (!productsResponse.data.rows || productsResponse.data.rows.length === 0) {
                console.error('[TRIBUTE] Нет доступных товаров');
                return null;
            }

            // Ищем товар по названию плана
            const products = productsResponse.data.rows;
            let targetProduct = products.find((p: any) =>
                p.name.includes(targetPlan.name) ||
                p.name.includes(targetPlan.name.replace(' ', ''))
            );

            if (!targetProduct && products.length > 0) {
                console.warn('[TRIBUTE] Товар для плана', targetPlan.name, 'не найден, используем первый доступный');
                targetProduct = products[0];
            }

            if (!targetProduct) {
                console.error('[TRIBUTE] Нет доступных товаров');
                return null;
            }

            console.log('[TRIBUTE] Используем товар:', targetProduct);

            // Используем готовую ссылку без параметров (Tribute не поддерживает параметры в URL)
            const paymentUrl = targetProduct.webLink;

            console.log('[TRIBUTE] Ссылка на оплату создана:', paymentUrl);

            // Сохраняем метаданные для обработки в webhook
            console.log('[TRIBUTE] Метаданные для webhook:', {
                telegramId: paymentData.telegramId,
                planType: paymentData.planType,
                duration: paymentData.duration
            });

            return paymentUrl;

        } catch (error) {
            console.error('[TRIBUTE] Ошибка создания платежа:', error);
            if (axios.isAxiosError(error)) {
                console.error('[TRIBUTE] Детали ошибки:', error.response?.data);
            }
            return null;
        }
    }

    /**
     * Обработка webhook от Tribute после успешной оплаты
     */
    static async handleTributeWebhook(webhookData: TributeWebhookData): Promise<boolean> {
        try {
            console.log('[TRIBUTE] Обработка webhook:', webhookData);

            if (webhookData.status !== 'success') {
                console.log('[TRIBUTE] Платеж не успешен, пропускаем');
                return false;
            }

            const metadata = webhookData.metadata || webhookData.user_data || {};
            console.log('[TRIBUTE] Метаданные webhook:', metadata);

            // Извлекаем данные из метаданных или определяем по сумме
            const telegramId = metadata.telegramId || metadata.telegram_id || webhookData.telegram_id || webhookData.user_id;
            let planType = metadata.planType || metadata.plan_type;
            let duration = metadata.duration;

            // Если метаданных нет, определяем план по сумме платежа
            if (!planType || !duration) {
                const amount = webhookData.amount;
                console.log('[TRIBUTE] Определяем план по сумме:', amount);

                if (amount === 17900) { // 179.00 рублей
                    planType = '1 месяц';
                    duration = 30;
                } else if (amount === 49900) { // 499.00 рублей
                    planType = '3 месяца';
                    duration = 90;
                } else if (amount === 89900) { // 899.00 рублей
                    planType = '6 месяцев';
                    duration = 180;
                } else if (amount === 149900) { // 1499.00 рублей
                    planType = '1 год';
                    duration = 365;
                } else {
                    console.warn('[TRIBUTE] Неизвестная сумма платежа:', amount);
                    planType = '1 месяц';
                    duration = 30;
                }

                console.log('[TRIBUTE] Определен план:', planType, 'длительность:', duration);
            }

            if (!telegramId) {
                console.error('[TRIBUTE] Отсутствует Telegram ID в webhook данных');
                console.error('[TRIBUTE] Полные данные webhook:', JSON.stringify(webhookData, null, 2));
                return false;
            }

            console.log('[TRIBUTE] Обработка платежа для Telegram ID:', telegramId, 'План:', planType, 'Длительность:', duration);

            // Проверяем, существует ли уже пользователь
            const existingUser = await this.findUserByTelegramId(telegramId);

            if (existingUser) {
                // Продлеваем существующую подписку
                console.log('[TRIBUTE] Продление подписки для существующего пользователя:', existingUser.username);

                const currentExpire = existingUser.expire || Date.now() / 1000;
                const newExpire = Math.max(currentExpire, Date.now() / 1000) + (duration * 24 * 60 * 60);

                try {
                    await marzbanAPI.updateUser(existingUser.username, {
                        expire: newExpire,
                        status: 'active'
                    });
                    console.log('[TRIBUTE] Подписка успешно продлена до:', new Date(newExpire * 1000).toISOString());
                    return true;
                } catch (updateError) {
                    console.error('[TRIBUTE] Ошибка продления подписки:', updateError);
                    return false;
                }
            } else {
                // Создаем нового пользователя
                console.log('[TRIBUTE] Создание нового пользователя для Telegram ID:', telegramId);

                const username = String(telegramId);
                const expire = Date.now() / 1000 + (duration * 24 * 60 * 60);

                // Все планы теперь безлимитные
                const dataLimit: number | null = null;

                const newUserData: UserCreate = {
                    username: username,
                    expire: expire,
                    data_limit: dataLimit,
                    status: 'active',
                    note: `telegram_id:${telegramId}, plan:${planType}, created_by_payment:${webhookData.payment_id}`,
                    proxies: {
                        vmess: { enabled: true },
                        vless: { enabled: true },
                        trojan: { enabled: true },
                        shadowsocks: { enabled: true }
                    }
                };

                try {
                    const createdUser = await marzbanAPI.createUser(newUserData, telegramId);

                    if (createdUser) {
                        console.log('[TRIBUTE] Пользователь создан успешно:', createdUser.username);
                        console.log('[TRIBUTE] Подписка активна до:', new Date((createdUser.expire || 0) * 1000).toISOString());
                        return true;
                    } else {
                        console.error('[TRIBUTE] Ошибка создания пользователя - API вернул null');
                        return false;
                    }
                } catch (createError) {
                    console.error('[TRIBUTE] Ошибка создания пользователя:', createError);
                    return false;
                }
            }

        } catch (error) {
            console.error('[TRIBUTE] Ошибка обработки webhook:', error);
            return false;
        }
    }

    /**
     * Поиск пользователя по полной subscription_url через административный API
     */
    private static async findUserBySubscriptionUrl(subscriptionUrl: string): Promise<User | null> {
        try {
            console.log('[AUTH] Поиск пользователя по subscription_url через административный API');

            // Попробуем извлечь имя пользователя из токена (если он base64)
            const token = this.extractTokenFromUrl(subscriptionUrl);
            let possibleUsername = null;

            if (token) {
                try {
                    const decoded = atob(token);
                    console.log('[AUTH] Декодированный токен:', decoded);

                    // Токен может содержать username в начале (например, "macpro,timestamp,...")
                    if (decoded.includes(',')) {
                        possibleUsername = decoded.split(',')[0];
                        console.log('[AUTH] Извлечено возможное имя пользователя из токена:', possibleUsername);
                    }
                } catch (e) {
                    console.log('[AUTH] Не удалось декодировать полный токен, пробуем извлечь base64 часть');

                    // Токен может содержать дополнительные символы после base64 части
                    // Попробуем найти и декодировать только base64 часть
                    try {
                        // Токен содержит дополнительные символы, попробуем разные варианты
                        console.log('[AUTH] Исходный токен:', token);

                        // Попробуем найти валидную base64 часть разными способами
                        const attempts = [];

                        // 1. До первого не-base64 символа
                        const validBase64Chars = token.match(/^[A-Za-z0-9+/=]*/)?.[0];
                        if (validBase64Chars && validBase64Chars.length > 0) {
                            attempts.push(validBase64Chars);
                        }

                        // 2. Первые N символов (разные длины)
                        for (let len = 16; len <= Math.min(token.length, 32); len += 4) {
                            attempts.push(token.substring(0, len));
                        }

                        // Пробуем декодировать каждую попытку
                        for (const attempt of attempts) {
                            try {
                                console.log('[AUTH] Пробуем декодировать часть:', attempt);
                                const decoded = atob(attempt);
                                console.log('[AUTH] Успешно декодировано:', decoded);

                                if (decoded.includes(',')) {
                                    possibleUsername = decoded.split(',')[0];
                                    console.log('[AUTH] Извлечено имя пользователя:', possibleUsername);
                                    break;
                                }
                            } catch (decodeError) {
                                console.log('[AUTH] Не удалось декодировать:', attempt);
                            }
                        }
                    } catch (e2) {
                        console.log('[AUTH] Не удалось извлечь имя пользователя из токена:', e2);
                    }
                }
            }

            // Получаем токен администратора
            const adminUsername = process.env.NEXT_PUBLIC_ADMIN_USERNAME || 'admin2';
            const adminPassword = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || 'admin';
            const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://qmvpn.ru';

            console.log('[AUTH] Получение токена администратора...');

            const formData = new URLSearchParams();
            formData.append('username', adminUsername);
            formData.append('password', adminPassword);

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
                console.error('[AUTH] Не удалось получить токен администратора');
                return null;
            }

            const adminToken = adminResponse.data.access_token;
            console.log('[AUTH] Токен администратора получен, запрашиваем список пользователей...');

            // Получаем всех пользователей
            const usersResponse = await axios.get(`${API_BASE_URL}/api/users?limit=1000`, {
                headers: {
                    Authorization: `Bearer ${adminToken}`
                }
            });

            if (usersResponse.data && usersResponse.data.users) {
                console.log('[AUTH] Получен список пользователей, количество:', usersResponse.data.users.length);

                // Сначала пробуем найти по имени пользователя из токена (самый надежный способ)
                if (possibleUsername) {
                    console.log('[AUTH] Ищем пользователя по имени из токена:', possibleUsername);
                    const userByName = usersResponse.data.users.find((user: any) =>
                        user.username === possibleUsername
                    );

                    if (userByName) {
                        console.log('[AUTH] Найден пользователь по имени из токена:', userByName.username);
                        console.log('[AUTH] - subscription_url:', userByName.subscription_url);
                        console.log('[AUTH] - status:', userByName.status);

                        // Возвращаем пользователя, даже если ссылка отличается
                        // (ссылки могут обновляться в системе)
                        return userByName;
                    }
                }

                // Ищем пользователя по точному совпадению subscription_url
                const foundUser = usersResponse.data.users.find((user: any) => {
                    if (user.subscription_url === subscriptionUrl) {
                        console.log('[AUTH] Найдено точное совпадение subscription_url для пользователя:', user.username);
                        return true;
                    }
                    return false;
                });

                if (foundUser) {
                    console.log('[AUTH] Найден пользователь:', foundUser.username);
                    return foundUser;
                }

                // Если точного совпадения нет, попробуем найти по частичному совпадению
                console.log('[AUTH] Точного совпадения не найдено, ищем по частичному совпадению...');

                const partialMatch = usersResponse.data.users.find((user: any) => {
                    if (user.subscription_url && subscriptionUrl.includes(user.subscription_url)) {
                        console.log('[AUTH] Найдено частичное совпадение для пользователя:', user.username);
                        return true;
                    }
                    return false;
                });

                if (partialMatch) {
                    console.log('[AUTH] Найден пользователь по частичному совпадению:', partialMatch.username);
                    return partialMatch;
                }

                // Ищем пользователя macpro специально (для отладки)
                const macproUser = usersResponse.data.users.find((user: any) => user.username === 'macpro');
                if (macproUser) {
                    console.log('[AUTH] Найден пользователь macpro:');
                    console.log('[AUTH] - username:', macproUser.username);
                    console.log('[AUTH] - subscription_url:', macproUser.subscription_url);
                    console.log('[AUTH] - status:', macproUser.status);
                }

                // Логируем всех пользователей для отладки
                console.log('[AUTH] Все пользователи в системе:');
                usersResponse.data.users.forEach((user: any, index: number) => {
                    console.log(`[AUTH] ${index + 1}. ${user.username} - ${user.subscription_url || 'нет ссылки'}`);
                });

                console.log('[AUTH] Искомая subscription_url:', subscriptionUrl);
            }

            console.log('[AUTH] Пользователь не найден');
            return null;

        } catch (error) {
            console.error('[AUTH] Ошибка поиска пользователя по subscription_url:', error);
            if (axios.isAxiosError(error)) {
                console.error('[AUTH] Детали ошибки:', {
                    status: error.response?.status,
                    statusText: error.response?.statusText,
                    data: error.response?.data
                });
            }
            return null;
        }
    }

    /**
     * Извлечение токена из URL подписки
     */
    private static extractTokenFromUrl(subscriptionUrl: string): string | null {
        try {
            const url = new URL(subscriptionUrl);
            const pathParts = url.pathname.split('/').filter(part => part.length > 0);

            // Ищем токен после /sub/ или /subscription/
            const subIndex = pathParts.findIndex(part =>
                part === 'sub' || part === 'subscription'
            );

            if (subIndex !== -1 && pathParts[subIndex + 1]) {
                return pathParts[subIndex + 1];
            }

            return null;
        } catch (error) {
            return null;
        }
    }

    /**
     * Получение тарифных планов
     */
    static getTariffPlans() {
        return [
            {
                id: '1month',
                name: '1 месяц',
                price: 179,
                duration: 30,
                dataLimit: null, // Безлимитный
                features: ['Безлимитный трафик', 'Все устройства', 'Высокая скорость', 'Без логов', '24/7 поддержка']
            },
            {
                id: '3months',
                name: '3 месяца',
                price: 499,
                duration: 90,
                dataLimit: null, // Безлимитный
                features: ['Безлимитный трафик', 'Все устройства', 'Высокая скорость', 'Без логов', '24/7 поддержка'],
                discount: Math.round((1 - (499 / (179 * 3))) * 100) // Скидка в процентах
            },
            {
                id: '6months',
                name: '6 месяцев',
                price: 899,
                duration: 180,
                dataLimit: null, // Безлимитный
                features: ['Безлимитный трафик', 'Все устройства', 'Высокая скорость', 'Без логов', '24/7 поддержка'],
                discount: Math.round((1 - (899 / (179 * 6))) * 100) // Скидка в процентах
            },
            {
                id: '1year',
                name: '1 год',
                price: 1499,
                duration: 365,
                dataLimit: null, // Безлимитный
                features: ['Безлимитный трафик', 'Все устройства', 'Высокая скорость', 'Без логов', '24/7 поддержка'],
                discount: Math.round((1 - (1499 / (179 * 12))) * 100), // Скидка в процентах
                popular: true // Самый популярный план
            }
        ];
    }
}