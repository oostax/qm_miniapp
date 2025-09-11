// Расширенная система достижений с категориями и экономикой наград

import { Achievement, AchievementCategory } from '../types/gamification';

// Категории достижений
export const ACHIEVEMENT_CATEGORIES: AchievementCategory[] = [
  {
    id: 'loyalty',
    name: 'Лояльность',
    description: 'За время с момента регистрации',
    icon: 'Clock',
    color: 'from-blue-400 to-blue-600'
  },
  {
    id: 'usage',
    name: 'Активность',
    description: 'За активное использование VPN',
    icon: 'Zap',
    color: 'from-green-400 to-green-600'
  },
  {
    id: 'traffic',
    name: 'Трафик',
    description: 'За объемы переданных данных',
    icon: 'TrendingUp',
    color: 'from-purple-400 to-purple-600'
  },
  {
    id: 'social',
    name: 'Социальные',
    description: 'За взаимодействие с сообществом',
    icon: 'Users',
    color: 'from-pink-400 to-pink-600'
  },

  {
    id: 'special',
    name: 'Особые',
    description: 'Уникальные и редкие достижения',
    icon: 'Crown',
    color: 'from-yellow-400 to-yellow-600'
  }
];

// Система достижений с продуманной экономикой
export const ACHIEVEMENTS: Achievement[] = [
  // === ЛОЯЛЬНОСТЬ (за время использования) ===
  {
    id: 'first_week',
    title: 'Первая неделя',
    description: '7 дней с момента регистрации',
    category: 'loyalty',
    rarity: 'common',
    requirements: { type: 'days_active', value: 7 },
    reward: { type: 'subscription_days', value: 1, description: '+1 день подписки или 100 XP' },
    icon: 'Calendar'
  },
  {
    id: 'monthly_user',
    title: 'Месячный клиент',
    description: '30 дней с момента регистрации',
    category: 'loyalty',
    rarity: 'common',
    requirements: { type: 'days_active', value: 30 },
    reward: { type: 'subscription_days', value: 3, description: '+3 дня подписки или 300 XP' },
    icon: 'Calendar'
  },
  {
    id: 'quarterly_loyalty',
    title: 'Квартальная верность',
    description: '90 дней с момента регистрации',
    category: 'loyalty',
    rarity: 'rare',
    requirements: { type: 'days_active', value: 90 },
    reward: { type: 'subscription_days', value: 7, description: '+7 дней подписки или 700 XP' },
    icon: 'Shield'
  },
  {
    id: 'annual_legend',
    title: 'Годовая легенда',
    description: '365 дней с момента регистрации',
    category: 'loyalty',
    rarity: 'legendary',
    requirements: { type: 'days_active', value: 365 },
    reward: { type: 'subscription_days', value: 30, description: '+30 дней подписки или 3000 XP' },
    icon: 'Crown'
  },
  {
    id: 'two_year_veteran',
    title: 'Двухлетний ветеран',
    description: '730 дней с момента регистрации',
    category: 'loyalty',
    rarity: 'legendary',
    requirements: { type: 'days_active', value: 730 },
    reward: { type: 'subscription_days', value: 60, description: '+60 дней подписки или 6000 XP' },
    icon: 'Crown'
  },

  // === АКТИВНОСТЬ (за использование) ===
  {
    id: 'daily_user',
    title: 'Ежедневный пользователь',
    description: 'Подключайтесь к VPN 7 дней подряд',
    category: 'usage',
    rarity: 'common',
    requirements: { type: 'consecutive_days', value: 7 },
    reward: { type: 'status_points', value: 100, description: '+100 XP' },
    icon: 'Zap'
  },
  {
    id: 'power_user',
    title: 'Активный пользователь',
    description: 'Используйте VPN более 8 часов в день в течение недели',
    category: 'usage',
    rarity: 'rare',
    requirements: { type: 'daily_hours', value: 8, condition: 'for_7_days' },
    reward: { type: 'subscription_days', value: 2, description: '+2 дня подписки' },
    icon: 'Zap'
  },
  {
    id: 'night_owl',
    title: 'Ночная сова',
    description: 'Используйте VPN в ночное время (00:00-06:00) 10 раз',
    category: 'usage',
    rarity: 'rare',
    requirements: { type: 'night_sessions', value: 10 },
    reward: { type: 'status_points', value: 200, description: '+200 XP' },
    icon: 'Moon'
  },
  {
    id: 'marathon_session',
    title: 'Марафонская сессия',
    description: 'Используйте VPN непрерывно 24 часа',
    category: 'usage',
    rarity: 'epic',
    requirements: { type: 'continuous_hours', value: 24 },
    reward: { type: 'subscription_days', value: 5, description: '+5 дней подписки' },
    icon: 'Clock'
  },

  // === ТРАФИК (за объемы данных) ===
  {
    id: 'first_gigabyte',
    title: 'Первый гигабайт',
    description: 'Передайте 1 ГБ данных через VPN',
    category: 'traffic',
    rarity: 'common',
    requirements: { type: 'traffic_gb', value: 1 },
    reward: { type: 'status_points', value: 50, description: '+50 XP' },
    icon: 'Download'
  },
  {
    id: 'data_enthusiast',
    title: 'Любитель данных',
    description: 'Передайте 100 ГБ данных через VPN',
    category: 'traffic',
    rarity: 'rare',
    requirements: { type: 'traffic_gb', value: 100 },
    reward: { type: 'subscription_days', value: 3, description: '+3 дня подписки' },
    icon: 'TrendingUp'
  },
  {
    id: 'bandwidth_master',
    title: 'Мастер трафика',
    description: 'Передайте 1 ТБ данных через VPN',
    category: 'traffic',
    rarity: 'epic',
    requirements: { type: 'traffic_gb', value: 1000 },
    reward: { type: 'subscription_days', value: 10, description: '+10 дней подписки' },
    icon: 'Database'
  },
  {
    id: 'data_legend',
    title: 'Легенда трафика',
    description: 'Передайте 10 ТБ данных через VPN',
    category: 'traffic',
    rarity: 'legendary',
    requirements: { type: 'traffic_gb', value: 10000 },
    reward: { type: 'subscription_days', value: 30, description: '+30 дней подписки' },
    icon: 'HardDrive'
  },
  {
    id: 'xp_collector',
    title: 'Коллекционер XP',
    description: 'Наберите 1000 XP',
    category: 'traffic',
    rarity: 'rare',
    requirements: { type: 'total_xp', value: 1000 },
    reward: { type: 'subscription_days', value: 5, description: '+5 дней подписки' },
    icon: 'Star'
  },
  {
    id: 'xp_master',
    title: 'Мастер XP',
    description: 'Наберите 5000 XP',
    category: 'traffic',
    rarity: 'epic',
    requirements: { type: 'total_xp', value: 5000 },
    reward: { type: 'subscription_days', value: 15, description: '+15 дней подписки' },
    icon: 'Crown'
  },

  // === СОЦИАЛЬНЫЕ (за взаимодействие) ===
  {
    id: 'first_feedback',
    title: 'Первый отзыв',
    description: 'Оставьте отзыв о сервисе',
    category: 'social',
    rarity: 'common',
    requirements: { type: 'feedback_count', value: 1 },
    reward: { type: 'subscription_days', value: 2, description: '+2 дня подписки' },
    icon: 'MessageSquare'
  },
  {
    id: 'helpful_reviewer',
    title: 'Полезный рецензент',
    description: 'Оставьте 5 подробных отзывов',
    category: 'social',
    rarity: 'rare',
    requirements: { type: 'detailed_feedback', value: 5 },
    reward: { type: 'subscription_days', value: 7, description: '+7 дней подписки' },
    icon: 'Star'
  },
  {
    id: 'community_helper',
    title: 'Помощник сообщества',
    description: 'Помогите другим пользователям в поддержке',
    category: 'social',
    rarity: 'epic',
    requirements: { type: 'support_helps', value: 10 },
    reward: { type: 'special_badge', value: 1, description: 'Значок "Помощник"' },
    icon: 'Users'
  },
  {
    id: 'newmeta_subscriber',
    title: 'Подписчик NewMeta Studio',
    description: 'Подпишитесь на канал NewMeta Studio в Telegram',
    category: 'social',
    rarity: 'common',
    requirements: { type: 'telegram_subscription', value: 1, condition: 'newmeta_studio' },
    reward: { type: 'subscription_days', value: 1, description: '+1 день подписки или 100 XP' },
    icon: 'Heart'
  },



  // === ОСОБЫЕ (уникальные достижения) ===
  {
    id: 'early_adopter',
    title: 'Ранний пользователь',
    description: 'Зарегистрировались до 1 января 2024 года',
    category: 'special',
    rarity: 'legendary',
    requirements: { type: 'user_number', value: 1, condition: 'less_than' },
    reward: { type: 'subscription_days', value: 30, description: '+30 дней подписки' },
    icon: 'Crown'
  },
  {
    id: 'beta_tester',
    title: 'Бета-тестер',
    description: 'Участвуйте в тестировании новых функций',
    category: 'special',
    rarity: 'epic',
    requirements: { type: 'beta_features', value: 3 },
    reward: { type: 'subscription_days', value: 14, description: '+14 дней подписки' },
    icon: 'TestTube'
  },
  {
    id: 'perfect_month',
    title: 'Идеальный месяц',
    description: 'Используйте VPN каждый день в течение месяца',
    category: 'special',
    rarity: 'epic',
    requirements: { type: 'perfect_month', value: 1 },
    reward: { type: 'subscription_days', value: 15, description: '+15 дней подписки' },
    icon: 'Trophy'
  },
  {
    id: 'milestone_hunter',
    title: 'Охотник за достижениями',
    description: 'Получите 50% всех достижений',
    category: 'special',
    rarity: 'legendary',
    requirements: { type: 'achievements_percent', value: 50 },
    reward: { type: 'subscription_days', value: 30, description: '+30 дней подписки' },
    icon: 'Target'
  },
  {
    id: 'active_user_rank',
    title: 'Активный юзер',
    description: 'Достигните ранга "Активный юзер"',
    category: 'special',
    rarity: 'epic',
    requirements: { type: 'total_xp', value: 7500 },
    reward: { type: 'subscription_days', value: 45, description: '+45 дней подписки' },
    icon: 'Zap'
  },
  {
    id: 'techno_guru_rank',
    title: 'Техногуру',
    description: 'Достигните ранга "Техногуру"',
    category: 'special',
    rarity: 'legendary',
    requirements: { type: 'total_xp', value: 12500 },
    reward: { type: 'subscription_days', value: 60, description: '+60 дней подписки' },
    icon: 'Crown'
  },
  {
    id: 'insider_rank',
    title: 'Инсайдер',
    description: 'Достигните ранга "Инсайдер"',
    category: 'special',
    rarity: 'legendary',
    requirements: { type: 'total_xp', value: 17500 },
    reward: { type: 'subscription_days', value: 90, description: '+90 дней подписки' },
    icon: 'Crown'
  },
  {
    id: 'legend_rank',
    title: 'Легенда VPN',
    description: 'Достигните легендарного ранга "Легенда"',
    category: 'special',
    rarity: 'legendary',
    requirements: { type: 'total_xp', value: 25000 },
    reward: { type: 'subscription_days', value: 180, description: '+180 дней подписки' },
    icon: 'Crown'
  }
];

// Экономика наград - анализ и балансировка
export const REWARD_ECONOMY = {
  // Базовые принципы:
  // 1. Common достижения: 1-3 дня или 50-100 XP
  // 2. Rare достижения: 3-7 дней или 200-300 XP
  // 3. Epic достижения: 7-15 дней или специальные награды
  // 4. Legendary достижения: 30+ дней или уникальные значки

  // Соотношение XP к дням подписки: 100 XP ≈ 1 день
  xpToDaysRatio: 100,

  // Максимальные награды по редкости
  maxRewards: {
    common: { days: 3, xp: 100 },
    rare: { days: 7, xp: 300 },
    epic: { days: 15, xp: 500 },
    legendary: { days: 60, xp: 1000 }
  },

  // Частота получения наград (для предотвращения злоупотреблений)
  cooldowns: {
    daily: 24 * 60 * 60 * 1000, // 24 часа
    weekly: 7 * 24 * 60 * 60 * 1000, // 7 дней
    monthly: 30 * 24 * 60 * 60 * 1000 // 30 дней
  }
};

// Функция для получения достижений по категории
export function getAchievementsByCategory(categoryId: string): Achievement[] {
  return ACHIEVEMENTS.filter(achievement => achievement.category === categoryId);
}

// Функция для расчета общей ценности наград пользователя
export function calculateTotalRewardValue(completedAchievements: string[]): number {
  return ACHIEVEMENTS
    .filter(achievement => completedAchievements.includes(achievement.id))
    .reduce((total, achievement) => {
      if (achievement.reward.type === 'subscription_days') {
        return total + achievement.reward.value;
      } else if (achievement.reward.type === 'status_points') {
        return total + (achievement.reward.value / REWARD_ECONOMY.xpToDaysRatio);
      }
      return total;
    }, 0);
}

// Функция для получения следующих рекомендуемых достижений
export function getRecommendedAchievements(userStats: any, completedAchievements: string[]): Achievement[] {
  return ACHIEVEMENTS
    .filter(achievement => !completedAchievements.includes(achievement.id))
    .filter(achievement => {
      // Логика фильтрации на основе статистики пользователя
      // Например, показывать только достижимые в ближайшее время
      return true; // Упрощенная версия
    })
    .slice(0, 5); // Показываем топ-5 рекомендаций
}