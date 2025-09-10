import { NextRequest, NextResponse } from 'next/server';
import { marzbanAPI } from '@/lib/api';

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

    // Авторизуемся как админ для получения данных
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

    // Вычисляем прогресс пользователя
    const accountAge = user.created_at 
      ? Math.floor((Date.now() - new Date(user.created_at).getTime()) / (1000 * 60 * 60 * 24))
      : 0;

    const dataUsageGB = user.used_traffic ? Math.floor(user.used_traffic / (1024 * 1024 * 1024)) : 0;
    const isActive = user.status === 'active';

    // Парсим заметки для получения информации о полученных наградах
    const claimedRewards = new Set<string>();
    if (user.note) {
      const rewardMatches = user.note.match(/reward_claimed:([^:,]+)/g);
      if (rewardMatches) {
        rewardMatches.forEach(match => {
          const achievementId = match.split(':')[1];
          claimedRewards.add(achievementId);
        });
      }
    }

    // Проверяем, есть ли у пользователя бесконечная подписка
    const hasInfiniteSubscription = !user.expire || 
      user.expire > 2000000000 || // Unix timestamp в секундах > 2033 год
      user.expire > 2000000000000; // Unix timestamp в миллисекундах > 2033 год

    // Определяем месячные цели
    const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM
    const monthlyGoals = [
      {
        id: 'monthly_loyalty',
        title: 'Месячная верность',
        description: 'Оставайтесь с нами весь месяц',
        progress: Math.min(accountAge % 30, 30),
        maxProgress: 30,
        reward: hasInfiniteSubscription 
          ? { type: 'status_points', value: 100, description: '+100 очков статуса' }
          : { type: 'subscription_days', value: 2, description: '+2 дня подписки' },
        timeLeft: `${30 - (accountAge % 30)} дней`,
        completed: (accountAge % 30) >= 30 || accountAge >= 30,
        claimed: claimedRewards.has(`monthly_loyalty_${currentMonth}`),
        month: currentMonth,
        expiresAt: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).toISOString()
      },
      {
        id: 'feedback_goal',
        title: 'Помощь в развитии',
        description: 'Оставьте отзыв о сервисе',
        progress: claimedRewards.has('feedback_given') ? 1 : 0,
        maxProgress: 1,
        reward: hasInfiniteSubscription 
          ? { type: 'status_points', value: 50, description: '+50 очков статуса' }
          : { type: 'subscription_days', value: 1, description: '+1 день подписки' },
        timeLeft: '25 дней',
        completed: claimedRewards.has('feedback_given'),
        claimed: claimedRewards.has(`feedback_goal_${currentMonth}`),
        month: currentMonth,
        expiresAt: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).toISOString()
      }
    ];

    // Определяем достижения
    const achievements = [
      {
        id: 'first_week',
        title: 'Первая неделя',
        description: 'Используете VPN 7 дней',
        progress: Math.min(accountAge, 7),
        maxProgress: 7,
        completed: accountAge >= 7,
        claimed: claimedRewards.has('first_week'),
        reward: hasInfiniteSubscription 
          ? { type: 'status_points', value: 50, description: '+50 очков статуса' }
          : { type: 'subscription_days', value: 1, description: '+1 день подписки' },
        rarity: 'common',
        category: 'Лояльность'
      },
      {
        id: 'first_month',
        title: 'Месячный клиент',
        description: 'Используете VPN 30 дней',
        progress: Math.min(accountAge, 30),
        maxProgress: 30,
        completed: accountAge >= 30,
        claimed: claimedRewards.has('first_month'),
        reward: hasInfiniteSubscription 
          ? { type: 'status_points', value: 150, description: '+150 очков статуса' }
          : { type: 'subscription_days', value: 3, description: '+3 дня подписки' },
        rarity: 'rare',
        category: 'Лояльность'
      },
      {
        id: 'quarter_loyalty',
        title: 'Квартальная верность',
        description: 'Используете VPN 90 дней',
        progress: Math.min(accountAge, 90),
        maxProgress: 90,
        completed: accountAge >= 90,
        claimed: claimedRewards.has('quarter_loyalty'),
        reward: hasInfiniteSubscription 
          ? { type: 'status_points', value: 350, description: '+350 очков статуса' }
          : { type: 'subscription_days', value: 7, description: '+7 дней подписки' },
        rarity: 'epic',
        category: 'Лояльность'
      },
      {
        id: 'yearly_legend',
        title: 'Годовая легенда',
        description: 'Используете VPN 365 дней',
        progress: Math.min(accountAge, 365),
        maxProgress: 365,
        completed: accountAge >= 365,
        claimed: claimedRewards.has('yearly_legend'),
        reward: hasInfiniteSubscription 
          ? { type: 'status_points', value: 1500, description: '+1500 очков статуса' }
          : { type: 'subscription_days', value: 30, description: '+30 дней подписки' },
        rarity: 'legendary',
        category: 'Лояльность'
      }
    ];

    // Система статусов
    const loyaltyPoints = accountAge * 10;
    const usagePoints = Math.min(Math.floor(dataUsageGB * 5), 500);
    const activityPoints = isActive ? 200 : 0;
    const totalPoints = loyaltyPoints + usagePoints + activityPoints;

    const statuses = [
      { name: 'Новичок', minPoints: 0, level: 1 },
      { name: 'Постоянный', minPoints: 300, level: 2 },
      { name: 'Верный', minPoints: 900, level: 3 },
      { name: 'Элитный', minPoints: 1800, level: 4 },
      { name: 'Легендарный', minPoints: 3650, level: 5 }
    ];

    // Находим текущий статус (не реверсируем массив)
    let currentStatus = statuses[0];
    for (let i = statuses.length - 1; i >= 0; i--) {
      if (totalPoints >= statuses[i].minPoints) {
        currentStatus = statuses[i];
        break;
      }
    }

    // Находим следующий статус
    const nextStatus = statuses.find(status => status.minPoints > totalPoints);

    return NextResponse.json({
      success: true,
      data: {
        user: {
          username: user.username,
          accountAge,
          dataUsageGB,
          isActive,
          totalPoints
        },
        status: {
          current: currentStatus,
          next: nextStatus
        },
        monthlyGoals,
        achievements,
        statistics: {
          totalAchievements: achievements.length,
          completedAchievements: achievements.filter(a => a.completed).length,
          claimedAchievements: achievements.filter(a => a.claimed).length,
          totalRewardsClaimed: claimedRewards.size,
          subscriptionDaysEarned: Array.from(claimedRewards).reduce((total, rewardId) => {
            const achievement = achievements.find(a => a.id === rewardId);
            return total + (achievement?.reward.type === 'subscription_days' ? achievement.reward.value : 0);
          }, 0)
        }
      }
    });

  } catch (error) {
    console.error('Error getting user progress:', error);
    return NextResponse.json(
      { success: false, error: 'Внутренняя ошибка сервера' },
      { status: 500 }
    );
  }
}