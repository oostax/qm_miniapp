import { NextRequest, NextResponse } from 'next/server';
import { AchievementStorage } from '../../../../lib/achievements-storage';

// POST /api/gamification/track-subscription - отслеживание подписки на канал
export async function POST(request: NextRequest) {
  try {
    const { username, channel } = await request.json();

    if (!username || !channel) {
      return NextResponse.json(
        { success: false, error: 'Не указан пользователь или канал' },
        { status: 400 }
      );
    }

    // Импортируем API только когда нужно
    const { marzbanAPI } = await import('../../../../lib/api');

    try {
      // Авторизуемся как админ
      const adminUsername = process.env.NEXT_PUBLIC_ADMIN_USERNAME || 'admin2';
      await marzbanAPI.autoLogin(adminUsername);

      // Получаем данные пользователя
      const user = await marzbanAPI.getUser(username);
      if (!user) {
        return NextResponse.json(
          { success: false, error: 'Пользователь не найден' },
          { status: 404 }
        );
      }

      const userNote = user.note || '';
      
      // Проверяем, есть ли уже это достижение
      const achievementData = AchievementStorage.decode(userNote);
      
      let achievementId = '';
      let xpReward = 0;
      
      // Определяем достижение в зависимости от канала
      if (channel === 'newmeta_studio') {
        achievementId = 'newmeta_subscriber';
        xpReward = 100; // 100 XP за подписку
        
        if (achievementData.claimed.has(achievementId)) {
          return NextResponse.json({
            success: false,
            error: 'Достижение уже получено'
          });
        }
      } else {
        return NextResponse.json(
          { success: false, error: 'Неизвестный канал' },
          { status: 400 }
        );
      }

      // Добавляем достижение
      const updatedNote = AchievementStorage.addAchievement(userNote, achievementId, xpReward);

      // Обновляем заметки пользователя
      await marzbanAPI.updateUser(username, { note: updatedNote });

      return NextResponse.json({
        success: true,
        message: 'Достижение получено!',
        data: {
          achievementId,
          xpGained: xpReward,
          totalXP: AchievementStorage.getTotalXP(updatedNote)
        }
      });

    } catch (error) {
      console.error('Error tracking subscription:', error);
      return NextResponse.json(
        { success: false, error: 'Ошибка обновления данных пользователя' },
        { status: 500 }
      );
    }

  } catch (error) {
    console.error('Error in track-subscription endpoint:', error);
    return NextResponse.json(
      { success: false, error: 'Внутренняя ошибка сервера' },
      { status: 500 }
    );
  }
}