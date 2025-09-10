import { NextResponse } from 'next/server';
import { AuthService, TributePaymentData } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const { planId, telegramId } = await req.json();
    
    console.log('[TRIBUTE API] Создание платежа для плана:', planId, 'Telegram ID:', telegramId);
    
    if (!planId || !telegramId) {
      return NextResponse.json({ 
        error: 'Не указан план или Telegram ID' 
      }, { status: 400 });
    }
    
    // Получаем информацию о тарифном плане
    const plans = AuthService.getTariffPlans();
    const selectedPlan = plans.find(plan => plan.id === planId);
    
    if (!selectedPlan) {
      return NextResponse.json({ 
        error: 'Неверный план' 
      }, { status: 400 });
    }
    
    // Подготавливаем данные для платежа
    const paymentData: TributePaymentData = {
      amount: selectedPlan.price,
      currency: 'RUB',
      description: `QMVPN - ${selectedPlan.name}`,
      telegramId: telegramId,
      planType: selectedPlan.id as '1month' | '3months' | '6months' | '1year',
      duration: selectedPlan.duration
    };
    
    // Создаем платеж через Tribute
    const paymentUrl = await AuthService.createTributePayment(paymentData);
    
    if (!paymentUrl) {
      console.error('[TRIBUTE API] Не удалось создать платеж');
      return NextResponse.json({ 
        error: 'Не удалось создать платеж' 
      }, { status: 500 });
    }
    
    console.log('[TRIBUTE API] Платеж создан успешно');
    
    return NextResponse.json({ 
      success: true, 
      paymentUrl: paymentUrl,
      plan: selectedPlan
    });
    
  } catch (error) {
    console.error('[TRIBUTE API] Ошибка создания платежа:', error);
    return NextResponse.json({ 
      error: 'Внутренняя ошибка сервера' 
    }, { status: 500 });
  }
}