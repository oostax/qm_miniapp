import { NextResponse } from 'next/server';
import { AuthService } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const { subscriptionUrl } = await req.json();
    
    console.log('[AUTH API] Попытка авторизации по ссылке подписки');
    
    if (!subscriptionUrl) {
      return NextResponse.json({ 
        error: 'Не указана ссылка подписки' 
      }, { status: 400 });
    }
    
    // Проверяем формат ссылки
    try {
      new URL(subscriptionUrl);
    } catch {
      return NextResponse.json({ 
        error: 'Неверный формат ссылки подписки' 
      }, { status: 400 });
    }
    
    // Пытаемся авторизоваться по ссылке подписки
    const authResult = await AuthService.authenticateBySubscriptionUrl(subscriptionUrl);
    
    if (!authResult.success) {
      console.error('[AUTH API] Ошибка авторизации:', authResult.error);
      return NextResponse.json({ 
        error: authResult.error || 'Ошибка авторизации' 
      }, { status: 401 });
    }
    
    console.log('[AUTH API] Успешная авторизация по ссылке подписки');
    
    // Возвращаем данные пользователя (без чувствительной информации)
    return NextResponse.json({
      success: true,
      user: {
        username: authResult.user?.username,
        status: authResult.user?.status,
        expire: authResult.user?.expire,
        data_limit: authResult.user?.data_limit,
        data_usage: authResult.user?.data_usage,
        subscription_url: authResult.user?.subscription_url,
        created_at: authResult.user?.created_at,
        note: authResult.user?.note,
        links: authResult.user?.links || [],
        proxies: authResult.user?.proxies || {},
        inbounds: authResult.user?.inbounds || {}
      }
    });
    
  } catch (error) {
    console.error('[AUTH API] Ошибка авторизации по ссылке подписки:', error);
    return NextResponse.json({ 
      error: 'Внутренняя ошибка сервера' 
    }, { status: 500 });
  }
}