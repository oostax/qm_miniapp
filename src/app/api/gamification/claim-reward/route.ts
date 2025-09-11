import { NextRequest, NextResponse } from 'next/server';

// POST /api/gamification/claim-reward - получение награды за достижение
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { username, achievementId, rewardType, rewardValue } = body;

    if (!username || !achievementId || !rewardType || !rewardValue) {
      return NextResponse.json(
        { success: false, error: 'Отсутствуют обязательные параметры' },
        { status: 400 }
      );
    }

    // Получаем API Marzban
    const { marzbanAPI } = await import('@/lib/api');

    try {
      // Авторизуемся как админ
      const adminUsername = process.env.NEXT_PUBLIC_ADMIN_USERNAME || 'admin2';
      await marzbanAPI.autoLogin(adminUsername);

      // Получаем данные пользователя
      const userData = await marzbanAPI.getUser(username);
      if (!userData) {
        return NextResponse.json(
          { success: false, error: 'Пользователь не найден' },
          { status: 404 }
        );
      }

      // Проверяем, не получена ли уже награда
      const userNote = typeof userData.note === 'string' ? userData.note : '';
      if (userNote.includes(`claimed_${achievementId}`)) {
        return NextResponse.json(
          { success: false, error: 'Награда уже получена' },
          { status: 400 }
        );
      }

      // Проверяем, есть ли у пользователя бесконечная подписка
      const hasInfiniteSubscription = !userData.expire ||
        userData.expire > 2000000000 || // Unix timestamp в секундах > 2033 год
        userData.expire > 2000000000000; // Unix timestamp в миллисекундах > 2033 год

      let message = '';
      let actualRewardType = rewardType;
      let actualRewardValue = rewardValue;

      // Используем новую компактную систему хранения достижений
      const { AchievementStorage } = await import('@/lib/achievements-storage');
      
      const xpAmount = hasInfiniteSubscription && rewardType === 'subscription_days'
        ? rewardValue * 100
        : (rewardType === 'status_points' ? rewardValue : 0);
      
      // Добавляем достижение к существующим данным в компактном формате
      const updatedNote = AchievementStorage.addAchievement(userNote, achievementId, xpAmount);

      let updateData: any;

      // Для пользователей с бесконечной подпиской конвертируем награды в XP
      if (hasInfiniteSubscription && rewardType === 'subscription_days') {
        actualRewardType = 'status_points';
        actualRewardValue = rewardValue * 100; // 1 день = 100 XP
        message = `Получено ${actualRewardValue} XP (конвертировано из ${rewardValue} дней)`;

        // Только обновляем заметку
        updateData = { note: updatedNote };
      } else {
        // Обрабатываем разные типы наград для обычных пользователей
        switch (rewardType) {
          case 'subscription_days':
            // Добавляем дни к подписке
            const currentTime = Math.floor(Date.now() / 1000);
            let baseExpire = userData.expire || currentTime;

            // Если подписка уже истекла, добавляем к текущему времени
            if (baseExpire < currentTime) {
              baseExpire = currentTime;
            }

            const newExpire = baseExpire + (rewardValue * 24 * 60 * 60); // дни в секунды

            updateData = {
              expire: newExpire,
              note: updatedNote
            };
            message = `Добавлено ${rewardValue} дней к подписке`;

            console.log(`[CLAIM REWARD] Subscription extension:`, {
              currentTime: new Date(currentTime * 1000).toISOString(),
              oldExpire: userData.expire ? new Date(userData.expire * 1000).toISOString() : 'null',
              baseExpire: new Date(baseExpire * 1000).toISOString(),
              newExpire: new Date(newExpire * 1000).toISOString(),
              daysAdded: rewardValue
            });
            break;

          case 'status_points':
            // XP очки - только обновляем заметку
            updateData = { note: updatedNote };
            message = `Получено ${rewardValue} XP`;
            break;

          case 'special_badge':
            // Специальный значок - только обновляем заметку
            updateData = { note: updatedNote };
            message = 'Получен специальный значок';
            break;

          default:
            return NextResponse.json(
              { success: false, error: 'Неизвестный тип награды' },
              { status: 400 }
            );
        }
      }

      // Проверяем длину заметки (ограничиваем до 1000 символов)
      if (updateData.note && updateData.note.length > 1000) {
        // Обрезаем старые записи, оставляя только последние
        const entries = updateData.note.split(', ');
        const recentEntries = entries.slice(-10); // Оставляем последние 10 записей
        updateData.note = recentEntries.join(', ');
        console.log(`[CLAIM REWARD] Note truncated to ${updateData.note.length} characters`);
      }

      console.log(`[CLAIM REWARD] Update data for ${username}:`, updateData);

      // Обновляем пользователя только с необходимыми полями
      try {
        await marzbanAPI.updateUser(username, updateData);
      } catch (updateError: any) {
        console.error(`[CLAIM REWARD] Failed to update user ${username}:`, updateError);

        // Если ошибка 422, попробуем обновить только заметку без других полей
        if (updateError.status === 422 && updateData.expire) {
          console.log(`[CLAIM REWARD] Retrying with note-only update for ${username}`);
          try {
            await marzbanAPI.updateUser(username, { note: updateData.note });
            console.log(`[CLAIM REWARD] Successfully updated note for ${username}`);
          } catch (noteError) {
            console.error(`[CLAIM REWARD] Failed to update note for ${username}:`, noteError);
            throw noteError;
          }
        } else {
          throw updateError;
        }
      }

      console.log(`[CLAIM REWARD] User ${username} claimed ${achievementId}:`, {
        originalReward: `${rewardType}=${rewardValue}`,
        actualReward: `${actualRewardType}=${actualRewardValue}`,
        hasInfiniteSubscription,
        xpAmount: actualRewardType === 'status_points' ? actualRewardValue : 0
      });

      return NextResponse.json({
        success: true,
        message,
        data: {
          achievementId,
          rewardType: actualRewardType,
          rewardValue: actualRewardValue,
          claimed: true
        }
      });

    } catch (error) {
      console.error('Error claiming reward:', error);
      return NextResponse.json(
        { success: false, error: 'Ошибка при получении награды' },
        { status: 500 }
      );
    }

  } catch (error) {
    console.error('Error in claim-reward endpoint:', error);
    return NextResponse.json(
      { success: false, error: 'Внутренняя ошибка сервера' },
      { status: 500 }
    );
  }
}