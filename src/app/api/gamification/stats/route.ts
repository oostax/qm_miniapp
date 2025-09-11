import { NextRequest, NextResponse } from 'next/server';
import { marzbanAPI } from '@/lib/api';

export async function GET(_request: NextRequest) {
  try {
    // Авторизуемся как админ для получения статистики
    const adminUsername = process.env.NEXT_PUBLIC_ADMIN_USERNAME || 'admin2';
    await marzbanAPI.autoLogin(adminUsername);

    // Получаем всех пользователей для анализа
    const usersResult = await marzbanAPI.getUsers(0, 1000);
    
    if (!usersResult) {
      return NextResponse.json(
        { success: false, error: 'Не удалось получить данные пользователей' },
        { status: 500 }
      );
    }

    const users = usersResult.users;
    
    // Анализируем статистику геймификации
    let totalRewardsClaimed = 0;
    let totalSubscriptionDaysGiven = 0;
    let activeUsers = 0;
    let usersWithAchievements = 0;
    
    const achievementStats = {
      first_week: 0,
      first_month: 0,
      quarter_loyalty: 0,
      yearly_legend: 0
    };

    users.forEach(user => {
      if (user.status === 'active') {
        activeUsers++;
      }

      if (user.note) {
        // Подсчитываем полученные награды
        const rewardMatches = user.note.match(/reward_claimed:([^:,]+)/g);
        if (rewardMatches) {
          usersWithAchievements++;
          totalRewardsClaimed += rewardMatches.length;
          
          // Подсчитываем дни подписки, выданные в качестве наград
          rewardMatches.forEach(match => {
            const achievementId = match.split(':')[1];
            
            // Определяем количество дней по типу достижения
            switch (achievementId) {
              case 'first_week':
                totalSubscriptionDaysGiven += 1;
                achievementStats.first_week++;
                break;
              case 'first_month':
                totalSubscriptionDaysGiven += 3;
                achievementStats.first_month++;
                break;
              case 'quarter_loyalty':
                totalSubscriptionDaysGiven += 7;
                achievementStats.quarter_loyalty++;
                break;
              case 'yearly_legend':
                totalSubscriptionDaysGiven += 30;
                achievementStats.yearly_legend++;
                break;
              default:
                if (achievementId.startsWith('monthly_loyalty')) {
                  totalSubscriptionDaysGiven += 2;
                } else if (achievementId.startsWith('feedback_goal')) {
                  totalSubscriptionDaysGiven += 1;
                }
                break;
            }
          });
        }
      }
    });

    // Вычисляем дополнительную статистику
    const totalUsers = users.length;
    const engagementRate = totalUsers > 0 ? (usersWithAchievements / totalUsers) * 100 : 0;
    const averageRewardsPerUser = usersWithAchievements > 0 ? totalRewardsClaimed / usersWithAchievements : 0;

    return NextResponse.json({
      success: true,
      data: {
        overview: {
          totalUsers,
          activeUsers,
          usersWithAchievements,
          engagementRate: Math.round(engagementRate * 100) / 100,
          totalRewardsClaimed,
          averageRewardsPerUser: Math.round(averageRewardsPerUser * 100) / 100
        },
        rewards: {
          totalSubscriptionDaysGiven,
          estimatedValue: totalSubscriptionDaysGiven * 6, // примерно 6 рублей за день
        },
        achievements: achievementStats,
        trends: {
          // Здесь можно добавить трендовую аналитику
          // например, рост числа пользователей с достижениями за последний месяц
        }
      }
    });

  } catch (error) {
    console.error('Error getting gamification stats:', error);
    return NextResponse.json(
      { success: false, error: 'Внутренняя ошибка сервера' },
      { status: 500 }
    );
  }
}