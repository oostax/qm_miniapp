import { NextResponse } from 'next/server';
import { MarzbanAPI } from '@/lib/api';

export async function POST(req: Request) {
  try {
    const { telegramId } = await req.json();
    
    console.log(`[API] Поиск пользователя по Telegram ID: ${telegramId}`);
    
    if (!telegramId) {
      return NextResponse.json({ error: 'Telegram ID не указан' }, { status: 400 });
    }
    
    // Создаем экземпляр API и авторизуемся
    const api = new MarzbanAPI();
    const adminUsername = process.env.NEXT_PUBLIC_ADMIN_USERNAME || 'admin2';
    const autoLoginSuccess = await api.autoLogin(adminUsername);
    
    if (!autoLoginSuccess) {
      console.error('[API] Не удалось авторизоваться для поиска пользователя');
      return NextResponse.json({ error: 'Ошибка авторизации API' }, { status: 500 });
    }
    
    // Получаем список пользователей
    const usersResult = await api.getUsers(0, 1000);
    
    if (!usersResult) {
      return NextResponse.json({ error: 'Не удалось получить список пользователей' }, { status: 500 });
    }
    
    // Ищем пользователя с указанным Telegram ID
    const userByTelegramId = usersResult.users.find(
      (u) => (
        u.username === String(telegramId) || 
        (u.note && u.note.includes(`telegram_id:${telegramId}`))
      )
    );
    
    if (userByTelegramId) {
      console.log(`[API] Найден пользователь по Telegram ID: ${userByTelegramId.username}`);
      return NextResponse.json({ username: userByTelegramId.username });
    }
    
    console.log(`[API] Пользователь с Telegram ID ${telegramId} не найден`);
    return NextResponse.json({ error: 'Пользователь не найден' }, { status: 404 });
  } catch (error) {
    console.error('[API] Ошибка при поиске пользователя по Telegram ID:', error);
    return NextResponse.json({ error: 'Внутренняя ошибка сервера' }, { status: 500 });
  }
} 