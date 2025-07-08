import { NextResponse } from 'next/server';
import { MarzbanAPI } from '@/lib/api';

export async function POST(req: Request) {
  try {
    const { username } = await req.json();
    
    console.log(`[API] Запрос данных о подписке для пользователя: ${username}`);
    
    if (!username) {
      return NextResponse.json({ error: 'Не указано имя пользователя' }, { status: 400 });
    }
    
    // Создаем экземпляр API
    const api = new MarzbanAPI();
    
    // Получаем данные о подписке пользователя
    const userSubscription = await api.getUserSubscriptionInfo(username);
    
    if (!userSubscription) {
      console.error(`[API] Не удалось получить данные о подписке для пользователя: ${username}`);
      return NextResponse.json({ error: 'Не удалось получить данные о подписке' }, { status: 404 });
    }
    
    console.log(`[API] Успешно получены данные о подписке для пользователя: ${username}`);
    
    // Возвращаем только необходимые данные о подписке, чтобы не передавать лишнюю информацию
    return NextResponse.json({
      username: userSubscription.username,
      status: userSubscription.status,
      expire: userSubscription.expire,
      data_limit: userSubscription.data_limit,
      data_usage: userSubscription.data_usage,
      subscription_url: userSubscription.subscription_url,
      links: userSubscription.links
    });
  } catch (error) {
    console.error('[API] Ошибка при получении данных о подписке:', error);
    return NextResponse.json({ error: 'Внутренняя ошибка сервера' }, { status: 500 });
  }
} 