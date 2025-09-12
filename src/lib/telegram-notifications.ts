/**
 * Модуль для отправки уведомлений администратору через Telegram Bot API
 */

const ADMIN_TELEGRAM_ID = 760360583;
const BOT_TOKEN = process.env.NEXT_PUBLIC_BOT_TOKEN;

export interface ReviewNotification {
  username: string;
  rating: number;
  text: string;
  date: string;
  isAnonymous?: boolean;
}

/**
 * Отправляет уведомление администратору о новом отзыве
 */
export async function sendReviewNotificationToAdmin(review: ReviewNotification): Promise<boolean> {
  if (!BOT_TOKEN) {
    console.warn('[TELEGRAM] Bot token не настроен, пропускаем отправку уведомления');
    return false;
  }

  try {
    const displayName = review.isAnonymous ? 'Анонимный пользователь' : review.username;
    const stars = '⭐'.repeat(review.rating);
    
    const message = `🔔 <b>Новый отзыв!</b>

👤 <b>Пользователь:</b> ${displayName}
${stars} <b>Оценка:</b> ${review.rating}/5
📅 <b>Дата:</b> ${review.date}

💬 <b>Отзыв:</b>
<i>${review.text}</i>

#отзыв #рейтинг${review.rating}`;

    const response = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: ADMIN_TELEGRAM_ID,
        text: message,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }),
    });

    if (response.ok) {
      console.log('[TELEGRAM] Уведомление о новом отзыве отправлено администратору');
      return true;
    } else {
      const errorData = await response.json();
      console.error('[TELEGRAM] Ошибка отправки уведомления:', errorData);
      return false;
    }
  } catch (error) {
    console.error('[TELEGRAM] Исключение при отправке уведомления:', error);
    return false;
  }
}

/**
 * Отправляет уведомление администратору о новом платеже
 */
export async function sendPaymentNotificationToAdmin(paymentInfo: {
  telegramId: number;
  username?: string;
  planType: string;
  amount: number;
  paymentId: string;
}): Promise<boolean> {
  if (!BOT_TOKEN) {
    console.warn('[TELEGRAM] Bot token не настроен, пропускаем отправку уведомления');
    return false;
  }

  try {
    const displayName = paymentInfo.username || `ID: ${paymentInfo.telegramId}`;
    
    const message = `💰 <b>Новый платеж!</b>

👤 <b>Пользователь:</b> ${displayName}
📱 <b>Telegram ID:</b> <code>${paymentInfo.telegramId}</code>
📦 <b>План:</b> ${paymentInfo.planType}
💵 <b>Сумма:</b> ${paymentInfo.amount / 100} ₽
🆔 <b>ID платежа:</b> <code>${paymentInfo.paymentId}</code>

#платеж #подписка`;

    const response = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: ADMIN_TELEGRAM_ID,
        text: message,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }),
    });

    if (response.ok) {
      console.log('[TELEGRAM] Уведомление о новом платеже отправлено администратору');
      return true;
    } else {
      const errorData = await response.json();
      console.error('[TELEGRAM] Ошибка отправки уведомления о платеже:', errorData);
      return false;
    }
  } catch (error) {
    console.error('[TELEGRAM] Исключение при отправке уведомления о платеже:', error);
    return false;
  }
}