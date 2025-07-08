import { NextResponse } from 'next/server';
import { MarzbanAPI } from '@/lib/api';

export async function POST(req: Request) {
  try {
    const { username, telegramId } = await req.json();
    
    console.log(`[API] Запрос на связывание пользователя ${username} с Telegram ID: ${telegramId}`);
    
    if (!username || !telegramId) {
      return NextResponse.json({ 
        error: 'Не указано имя пользователя или Telegram ID' 
      }, { status: 400 });
    }
    
    // Создаем экземпляр API и авторизуемся
    const api = new MarzbanAPI();
    const adminUsername = process.env.NEXT_PUBLIC_ADMIN_USERNAME || 'admin2';
    const autoLoginSuccess = await api.autoLogin(adminUsername);
    
    if (!autoLoginSuccess) {
      console.error('[API] Не удалось авторизоваться для обновления пользователя');
      return NextResponse.json({ error: 'Ошибка авторизации API' }, { status: 500 });
    }
    
    try {
      // Получаем данные пользователя
      const user = await api.getUser(username);
      
      if (!user) {
        return NextResponse.json({ error: 'Пользователь не найден' }, { status: 404 });
      }
      
      // Проверяем, есть ли уже Telegram ID в note
      const hasTelegramId = user.note && user.note.includes(`telegram_id:${telegramId}`);
      
      if (hasTelegramId) {
        console.log(`[API] Пользователь ${username} уже связан с Telegram ID: ${telegramId}`);
        return NextResponse.json({ success: true, message: 'Пользователь уже связан с Telegram ID' });
      }
      
      // Обновляем заметку пользователя, добавляя Telegram ID
      const notePrefix = user.note ? `${user.note}, ` : '';
      const updatedNote = `${notePrefix}telegram_id:${telegramId}`;
      
      // Обновляем пользователя
      await api.updateUser(username, { 
        note: updatedNote 
      });
      
      console.log(`[API] Успешно связан пользователь ${username} с Telegram ID: ${telegramId}`);
      return NextResponse.json({ success: true });
    } catch (userError) {
      console.error(`[API] Ошибка при обновлении пользователя:`, userError);
      return NextResponse.json({ error: 'Не удалось обновить пользователя' }, { status: 500 });
    }
  } catch (error) {
    console.error('[API] Ошибка при связывании Telegram ID:', error);
    return NextResponse.json({ error: 'Внутренняя ошибка сервера' }, { status: 500 });
  }
} 