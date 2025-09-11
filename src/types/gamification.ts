// Общие типы для системы геймификации

export interface Achievement {
  id: string;
  title: string;
  description: string;
  category: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  progress?: number;
  completed?: boolean;
  claimed?: boolean;
  reward: {
    type: 'subscription_days' | 'status_points' | 'special_badge' | 'discount';
    value: number;
    description: string;
  };
  requirements: {
    type: string;
    value: number;
    condition?: string;
  };
  icon?: string;
  unlockLevel?: number;
}

export interface AchievementCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
}

export interface MonthlyGoal {
  id: string;
  title: string;
  description: string;
  progress: number;
  maxProgress: number;
  reward: {
    type: string;
    value: number;
    description: string;
  };
  timeLeft: string;
  completed: boolean;
  claimed: boolean;
  month: string;
  expiresAt: string;
}

export interface UserProgress {
  user: {
    username: string;
    accountAge: number;
    totalPoints: number;
  };
  status: {
    current: {
      name: string;
      level: number;
      minPoints: number;
    };
    next?: {
      name: string;
      level: number;
      minPoints: number;
    };
  };
  achievements: Achievement[];
  monthlyGoals: MonthlyGoal[];
  statistics: {
    completedAchievements: number;
    totalAchievements: number;
    totalRewardValue: number;
  };
}

export interface GamificationProps {
  currentUser: any;
  onUserUpdate?: () => void;
}