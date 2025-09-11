import { NextRequest, NextResponse } from 'next/server';

// GET /api/gamification/user-xp - получить общий XP пользователя
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const username = searchParams.get('username');

    if (!username) {
      return NextResponse.json(
        { success: false, error: 'Имя пользователя не указано' },
        { status: 400 }
      );
    }

    // Получаем данные пользователя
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

      // Вычисляем XP
      const usedTrafficBytes = typeof userData.used_traffic === 'number' ? userData.used_traffic : 0;
      const usedTrafficGB = usedTrafficBytes / (1024 * 1024 * 1024);
      
      // XP за трафик: 10 XP за каждый ГБ
      const trafficXP = Math.floor(usedTrafficGB * 10);
      
      // XP за достижения (из заметок пользователя)
      const userNote = typeof userData.note === 'string' ? userData.note : '';
      
      // Используем новую компактную систему хранения достижений
      const { AchievementStorage } = await import('@/lib/achievements-storage');
      const achievementXP = AchievementStorage.getTotalXP(userNote);
      
      console.log(`[USER XP] ${username} - Achievement XP: ${achievementXP}`);
      
      // XP за отзывы
      const feedbackCount = userNote.split('feedback:').length - 1;
      const feedbackXP = feedbackCount * 50; // 50 XP за каждый отзыв
      
      // Общий XP
      const totalXP = trafficXP + achievementXP + feedbackXP;
      
      // Вычисляем уровень
      const currentLevel = Math.floor(totalXP / 500) + 1;
      const nextLevelXP = currentLevel * 500;
      const progressToNextLevel = totalXP % 500;
      
      // Определяем ранг
      const getRankByLevel = (level: number) => {
        if (level >= 50) return { name: 'Легенда', color: 'from-red-500 to-pink-600' };
        if (level >= 35) return { name: 'Инсайдер', color: 'from-indigo-500 to-purple-600' };
        if (level >= 25) return { name: 'Техногуру', color: 'from-cyan-400 to-blue-500' };
        if (level >= 15) return { name: 'Активный юзер', color: 'from-orange-400 to-red-500' };
        if (level >= 5) return { name: 'Исследователь', color: 'from-green-400 to-green-600' };
        return { name: 'Новичок', color: 'from-gray-400 to-gray-600' };
      };

      const currentRank = getRankByLevel(currentLevel);

      return NextResponse.json({
        success: true,
        data: {
          totalXP,
          currentLevel,
          nextLevelXP,
          progressToNextLevel,
          rank: currentRank,
          breakdown: {
            trafficXP,
            achievementXP,
            feedbackXP,
            trafficGB: Math.floor(usedTrafficGB * 100) / 100 // Округляем до 2 знаков
          }
        }
      });

    } catch (error) {
      console.error('Error fetching user XP data:', error);
      return NextResponse.json(
        { success: false, error: 'Ошибка получения данных пользователя' },
        { status: 500 }
      );
    }

  } catch (error) {
    console.error('Error in user XP endpoint:', error);
    return NextResponse.json(
      { success: false, error: 'Внутренняя ошибка сервера' },
      { status: 500 }
    );
  }
}