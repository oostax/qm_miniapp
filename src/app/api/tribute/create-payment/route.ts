import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '@/lib/auth';

export async function POST(req: NextRequest) {
  console.log('[API] Получен запрос на создание платежа');
  
  try {
    const body = await req.json();
    console.log('[API] Тело запроса:', body);
    
    const { planId, telegramId } = body;

    if (!planId || !telegramId) {
      console.error('[API] Отсутствуют обязательные параметры:', { planId, telegramId });
      return NextResponse.json(
        { success: false, error: 'Отсутствуют обязательные параметры' },
        { status: 400 }
      );
    }

    console.log('[CREATE PAYMENT] Создание платежа для плана:', planId, 'Telegram ID:', telegramId);

    // Получаем информацию о плане
    const plans = AuthService.getTariffPlans();
    console.log('[API] Доступные планы:', plans.map(p => ({ id: p.id, name: p.name })));
    
    const plan = plans.find(p => p.id === planId);
    console.log('[API] Найденный план:', plan);

    if (!plan) {
      console.error('[API] План не найден:', planId);
      return NextResponse.json(
        { success: false, error: `План не найден: ${planId}` },
        { status: 404 }
      );
    }

    // Подготавливаем данные для платежа
    const paymentData = {
      amount: plan.price,
      currency: 'RUB',
      description: `QMVPN - ${plan.name}`,
      telegramId: telegramId,
      planType: plan.name,
      duration: plan.duration
    };

    console.log('[CREATE PAYMENT] Данные платежа:', paymentData);

    // Создаем платеж через Tribute
    console.log('[CREATE PAYMENT] Вызываем AuthService.createTributePayment...');
    
    try {
      const paymentUrl = await AuthService.createTributePayment(paymentData);
      console.log('[CREATE PAYMENT] Результат от AuthService:', paymentUrl);

      if (paymentUrl) {
        console.log('[CREATE PAYMENT] Платеж создан успешно:', paymentUrl);
        return NextResponse.json({
          success: true,
          paymentUrl: paymentUrl
        });
      } else {
        console.error('[CREATE PAYMENT] AuthService вернул null');
        return NextResponse.json(
          { success: false, error: 'Не удалось создать платеж' },
          { status: 500 }
        );
      }
    } catch (tributeError) {
      console.error('[CREATE PAYMENT] Ошибка в AuthService.createTributePayment:', tributeError);
      const errorMessage = tributeError instanceof Error ? tributeError.message : 'Неизвестная ошибка Tribute API';
      return NextResponse.json(
        { success: false, error: `Ошибка Tribute API: ${errorMessage}` },
        { status: 500 }
      );
    }

  } catch (error) {
    console.error('[CREATE PAYMENT] Общая ошибка:', error);
    const errorMessage = error instanceof Error ? error.message : 'Неизвестная внутренняя ошибка';
    return NextResponse.json(
      { success: false, error: `Внутренняя ошибка сервера: ${errorMessage}` },
      { status: 500 }
    );
  }
}