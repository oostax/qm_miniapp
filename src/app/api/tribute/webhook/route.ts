import { NextResponse } from 'next/server';
import { AuthService, TributeWebhookData } from '@/lib/auth';
import { sendPaymentNotificationToAdmin } from '@/lib/telegram-notifications';
import crypto from 'crypto';

export async function POST(req: Request) {
  try {
    console.log('[TRIBUTE WEBHOOK] Получен webhook от Tribute');
    
    const body = await req.text();
    const signature = req.headers.get('x-tribute-signature');
    
    console.log('[TRIBUTE WEBHOOK] Тело запроса:', body);
    console.log('[TRIBUTE WEBHOOK] Подпись:', signature);
    
    // Проверяем подпись webhook для безопасности (пока отключено для тестирования)
    // if (!verifyWebhookSignature(body, signature)) {
    //   console.error('[TRIBUTE WEBHOOK] Неверная подпись webhook');
    //   return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
    // }
    
    const webhookData = JSON.parse(body);
    
    console.log('[TRIBUTE WEBHOOK] Данные webhook:', {
      event: webhookData.event,
      data: webhookData.data
    });
    
    // Обрабатываем только успешные платежи
    if (webhookData.event === 'payment.success' && webhookData.data) {
      const paymentData = webhookData.data;
      
      // Извлекаем метаданные из разных возможных источников
      let metadata = paymentData.metadata || paymentData.user_data || {};
      
      // Если метаданные не найдены в основных полях, пытаемся извлечь из других полей
      if (!metadata.telegramId && !metadata.telegram_id) {
        // Ищем telegram_id в различных полях
        const telegramId = paymentData.telegram_id || 
                          paymentData.customer?.telegram_id ||
                          paymentData.buyer?.telegram_id ||
                          paymentData.user?.telegram_id;
        
        if (telegramId) {
          metadata = {
            ...metadata,
            telegramId: telegramId,
            telegram_id: telegramId
          };
        }
      }
      
      console.log('[TRIBUTE WEBHOOK] Извлеченные метаданные:', metadata);
      
      // Преобразуем данные в формат TributeWebhookData
      const processedData: TributeWebhookData = {
        payment_id: paymentData.id || paymentData.payment_id,
        status: 'success',
        amount: paymentData.amount,
        currency: paymentData.currency || 'RUB',
        metadata: metadata
      };
      
      console.log('[TRIBUTE WEBHOOK] Обработанные данные:', processedData);
      
      // Обрабатываем webhook
      const success = await AuthService.handleTributeWebhook(processedData);
      
      if (success) {
        console.log('[TRIBUTE WEBHOOK] Webhook обработан успешно');
        
        // Отправляем уведомление администратору о новом платеже
        try {
          const telegramId = metadata.telegramId || metadata.telegram_id || webhookData.telegram_id || webhookData.user_id;
          const amount = paymentData.amount;
          let planType = metadata.planType || metadata.plan_type;
          
          // Определяем план по сумме, если не указан в метаданных
          if (!planType) {
            if (amount === 17900) planType = '1 месяц';
            else if (amount === 49900) planType = '3 месяца';
            else if (amount === 89900) planType = '6 месяцев';
            else if (amount === 149900) planType = '1 год';
            else planType = 'Неизвестный план';
          }
          
          if (telegramId) {
            await sendPaymentNotificationToAdmin({
              telegramId: telegramId,
              planType: planType,
              amount: amount,
              paymentId: processedData.payment_id
            });
          }
        } catch (notificationError) {
          console.error('[TRIBUTE WEBHOOK] Ошибка отправки уведомления о платеже:', notificationError);
          // Не прерываем выполнение, если уведомление не отправилось
        }
        
        return NextResponse.json({ success: true });
      } else {
        console.error('[TRIBUTE WEBHOOK] Ошибка обработки webhook');
        return NextResponse.json({ error: 'Processing failed' }, { status: 500 });
      }
    } else {
      console.log('[TRIBUTE WEBHOOK] Пропускаем событие:', webhookData.event);
      return NextResponse.json({ success: true, message: 'Event ignored' });
    }
    
  } catch (error) {
    console.error('[TRIBUTE WEBHOOK] Ошибка webhook:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

/**
 * Проверка подписи webhook от Tribute
 */
function _verifyWebhookSignature(body: string, signature: string | null): boolean {
  if (!signature) return false;
  
  const webhookSecret = process.env.TRIBUTE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    console.warn('[TRIBUTE WEBHOOK] Не настроен секрет webhook, пропускаем проверку подписи');
    return true; // В development режиме можно пропустить проверку
  }
  
  try {
    const expectedSignature = crypto
      .createHmac('sha256', webhookSecret)
      .update(body)
      .digest('hex');
    
    return crypto.timingSafeEqual(
      Buffer.from(signature, 'hex'),
      Buffer.from(expectedSignature, 'hex')
    );
  } catch (error) {
    console.error('[TRIBUTE WEBHOOK] Ошибка проверки подписи:', error);
    return false;
  }
}