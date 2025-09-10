import { NextRequest, NextResponse } from 'next/server';

// GET /api/rating - получить рейтинг пользователей
export async function GET(request: NextRequest) {
  try {
    const { marzbanAPI } = await import('../../../lib/api');
    
    try {
      // Авторизуемся как админ
      const adminUsername = process.env.NEXT_PUBLIC_ADMIN_USERNAME || 'admin2';
      await marzbanAPI.autoLogin(adminUsername);
      
      // Получаем список всех пользователей
      const usersResponse = await marzbanAPI.getUsers(0, 100); // Получаем до 100 пользователей
      if (!usersResponse || !usersResponse.users || usersResponse.users.length === 0) {
        return NextResponse.json({
          success: true,
          data: []
        });
      }
      
      const users = usersResponse.users;

      // Обрабатываем данные пользователей для рейтинга
      const ratingData = users.map((user, index) => {
        const usedTrafficBytes = typeof user.used_traffic === 'number' ? user.used_traffic : 0;
        const usedTrafficGB = usedTrafficBytes / (1024 * 1024 * 1024);
        
        // Вычисляем XP
        const trafficXP = Math.floor(usedTrafficGB * 10);
        const userNote = typeof user.note === 'string' ? user.note : '';
        const claimedAchievements = (userNote.match(/claimed_/g) || []).length;
        const achievementXP = claimedAchievements * 100;
        const feedbackCount = userNote.split('feedback:').length - 1;
        const feedbackXP = feedbackCount * 50;
        const totalXP = trafficXP + achievementXP + feedbackXP;
        
        // Вычисляем уровень
        const level = Math.floor(totalXP / 500) + 1;
        
        // Определяем ранг
        const getRank = (level: number) => {
          if (level >= 50) return 'Легенда';
          if (level >= 35) return 'Инсайдер';
          if (level >= 25) return 'Техногуру';
          if (level >= 15) return 'Активный юзер';
          if (level >= 5) return 'Исследователь';
          return 'Новичок';
        };

        return {
          username: user.username,
          totalXP,
          level,
          rank: getRank(level),
          trafficGB: Math.round(usedTrafficGB * 100) / 100,
          achievementsCount: claimedAchievements,
          position: index + 1
        };
      })
      .filter(user => user.totalXP >= 0) // Показываем всех пользователей
      .sort((a, b) => b.totalXP - a.totalXP) // Сортируем по XP
      .map((user, index) => ({ ...user, position: index + 1 })); // Обновляем позиции

      return NextResponse.json({
        success: true,
        data: ratingData
      });

    } catch (error) {
      console.error('Error fetching rating data:', error);
      return NextResponse.json(
        { success: false, error: 'Ошибка получения данных рейтинга' },
        { status: 500 }
      );
    }

  } catch (error) {
    console.error('Error in rating endpoint:', error);
    return NextResponse.json(
      { success: false, error: 'Внутренняя ошибка сервера' },
      { status: 500 }
    );
  }
}