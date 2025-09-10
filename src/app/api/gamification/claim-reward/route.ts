import { NextRequest, NextResponse } from 'next/server';
import { marzbanAPI } from '@/lib/api';

export async function POST(request: NextRequest) {
  try {
    const { username, rewardType, rewardValue, achievementId } = await request.json();

    if (!username || !rewardType || !rewardValue) {
      return NextResponse.json(
        { success: false, error: 'Отсутствуют обязательные параметры' },
        { status: 400 }
      );
    }

    // Авторизуемся как админ для выдачи наград
    const adminUsername = process.env.NEXT_PUBLIC_ADMIN_USERNAME || 'admin2';
    await marzbanAPI.autoLogin(adminUsername);

    // Получаем текущие данные пользователя
    const currentUser = await marzbanAPI.getUser(username);
    if (!currentUser) {
      return NextResponse.json(
        { success: false, error: 'Пользователь не найден' },
        { status: 404 }
      );
    }

    const updateData: any = {};

    // Проверяем, есть ли у пользователя бесконечная подписка
    const hasInfiniteSubscription = !currentUser.expire || 
      currentUser.expire > 2000000000 || // Unix timestamp в секундах > 2033 год
      currentUser.expire > 2000000000000; // Unix timestamp в миллисекундах > 2033 год // Более 2033 года считаем бесконечной

    // Обрабатываем разные типы наград
    switch (rewardType) {
      case 'subscription_days':
        if (hasInfiniteSubscription) {
          // Для бесконечных подписок не добавляем дни, только отмечаем получение награды
          console.log(`[REWARD] Пользователь ${username} имеет бесконечную подписку, дни не добавляются`);
        } else {
          // Добавляем дни к подписке только для ограниченных подписок
          const currentExpire = currentUser.expire || Math.floor(Date.now() / 1000);
          const newExpire = currentExpire + (rewardValue * 24 * 60 * 60); // дни в секунды
          updateData.expire = newExpire;
        }
        break;

      case 'data_limit_bonus':
        // Увеличиваем лимит данных (если он установлен)
        if (currentUser.data_limit) {
          const bonusBytes = rewardValue * 1024 * 1024 * 1024; // GB в байты
          updateData.data_limit = currentUser.data_limit + bonusBytes;
        }
        break;

      case 'status_points':
        // Для очков статуса просто отмечаем получение награды
        // Очки уже учтены в системе подсчета статуса
        console.log(`[REWARD] Пользователь ${username} получил ${rewardValue} очков статуса`);
        break;

      default:
        return NextResponse.json(
          { success: false, error: 'Неизвестный тип награды' },
          { status: 400 }
        );
    }

    // Обновляем заметку пользователя с информацией о полученной награде
    const currentNote = currentUser.note || '';
    const rewardNote = `reward_claimed:${achievementId}:${new Date().toISOString()}`;
    updateData.note = currentNote ? `${currentNote}, ${rewardNote}` : rewardNote;

    // Применяем обновления
    const updatedUser = await marzbanAPI.updateUser(username, updateData);

    let rewardMessage = 'Награда получена!';
    
    if (rewardType === 'subscription_days') {
      rewardMessage = hasInfiniteSubscription 
        ? 'Награда получена! У вас бесконечная подписка, дополнительные дни не требуются.'
        : `Награда получена! ${rewardValue} дней добавлено к подписке`;
    } else if (rewardType === 'status_points') {
      rewardMessage = `Награда получена! +${rewardValue} очков статуса`;
    } else if (rewardType === 'data_limit_bonus') {
      rewardMessage = `Награда получена! +${rewardValue} ГБ к лимиту трафика`;
    }

    return NextResponse.json({
      success: true,
      message: rewardMessage,
      user: updatedUser,
      reward: {
        type: rewardType,
        value: rewardValue,
        claimedAt: new Date().toISOString(),
        applied: !hasInfiniteSubscription
      }
    });

  } catch (error) {
    console.error('Error claiming reward:', error);
    return NextResponse.json(
      { success: false, error: 'Внутренняя ошибка сервера' },
      { status: 500 }
    );
  }
}