'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { useApp } from '@/lib/context';
import { formatBytes } from '@/lib/utils';
import { Award, Gift, Star, Trophy, Zap } from 'lucide-react';

// Определение типов для достижений
interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  progress: number;
  maxProgress: number;
  completed: boolean;
  reward?: string;
}

// Компонент для отображения одного достижения
function AchievementItem({ achievement }: { achievement: Achievement }) {
  return (
    <div className="flex items-center gap-4 p-3 rounded-lg border bg-card hover:bg-accent/10 transition-colors">
      <div className={`p-2 rounded-full ${achievement.completed ? 'bg-primary/20' : 'bg-muted'}`}>
        {achievement.icon}
      </div>
      <div className="flex-1 space-y-1">
        <div className="flex items-center justify-between">
          <h4 className="font-medium">{achievement.title}</h4>
          {achievement.completed && (
            <span className="text-xs bg-primary/20 text-primary px-2 py-0.5 rounded-full">
              Выполнено
            </span>
          )}
        </div>
        <p className="text-xs text-muted-foreground">{achievement.description}</p>
        <div className="space-y-1">
          <Progress value={(achievement.progress / achievement.maxProgress) * 100} />
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{achievement.progress} / {achievement.maxProgress}</span>
            {achievement.reward && <span>Награда: {achievement.reward}</span>}
          </div>
        </div>
      </div>
    </div>
  );
}

export function UserAchievements() {
  const { currentUser } = useApp();
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [userLevel, setUserLevel] = useState(1);
  const [userExp, setUserExp] = useState(0);
  const [nextLevelExp, setNextLevelExp] = useState(100);

  // Имитация загрузки достижений пользователя
  useEffect(() => {
    if (currentUser) {
      // В реальном приложении здесь будет запрос к API для получения достижений
      const dataUsage = currentUser.data_usage || 0;
      // const dataLimit = currentUser.data_limit || Infinity; // Закомментировано, так как не используется
      
      // Вычисляем уровень пользователя на основе использованного трафика
      const calculatedLevel = Math.max(1, Math.floor(Math.log10(dataUsage / 1024 / 1024) / 2));
      setUserLevel(calculatedLevel);
      
      // Вычисляем опыт для следующего уровня
      setUserExp(dataUsage / 1024 / 1024); // МБ использованного трафика как опыт
      setNextLevelExp(Math.pow(10, calculatedLevel * 2 + 2)); // Формула для следующего уровня
      
      // Генерируем достижения на основе данных пользователя
      const userAchievements: Achievement[] = [
        {
          id: 'first_connection',
          title: 'Первое подключение',
          description: 'Успешно подключитесь к VPN в первый раз',
          icon: <Zap className="h-5 w-5 text-yellow-500" />,
          progress: 1,
          maxProgress: 1,
          completed: true,
          reward: '+10 дней подписки',
        },
        {
          id: 'data_usage',
          title: 'Активный пользователь',
          description: 'Используйте 10 ГБ трафика',
          icon: <Award className="h-5 w-5 text-blue-500" />,
          progress: Math.min(dataUsage / (10 * 1024 * 1024 * 1024), 1) * 10,
          maxProgress: 10,
          completed: dataUsage >= 10 * 1024 * 1024 * 1024,
          reward: '+5% к скорости',
        },
        {
          id: 'long_usage',
          title: 'Постоянный клиент',
          description: 'Используйте VPN в течение 30 дней',
          icon: <Trophy className="h-5 w-5 text-purple-500" />,
          progress: 15, // В реальном приложении это будет вычисляться
          maxProgress: 30,
          completed: false,
          reward: 'Скидка 10% на продление',
        },
        {
          id: 'invite_friends',
          title: 'Приведи друга',
          description: 'Пригласите 3 друзей использовать наш VPN',
          icon: <Gift className="h-5 w-5 text-pink-500" />,
          progress: 1,
          maxProgress: 3,
          completed: false,
          reward: '+15 дней за каждого друга',
        },
        {
          id: 'speed_test',
          title: 'Скоростной тест',
          description: 'Достигните скорости 100 Мбит/с на нашем VPN',
          icon: <Star className="h-5 w-5 text-amber-500" />,
          progress: 85,
          maxProgress: 100,
          completed: false,
          reward: 'Бейдж "Скоростной"',
        },
      ];
      
      setAchievements(userAchievements);
    }
  }, [currentUser]);

  if (!currentUser) {
    return null;
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Ваши достижения</CardTitle>
        <CardDescription>Выполняйте задания и получайте награды</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Уровень пользователя */}
        <div className="flex items-center gap-4">
          <Avatar className="h-16 w-16 border-2 border-primary">
            <div className="text-xl font-bold">{userLevel}</div>
          </Avatar>
          <div className="flex-1">
            <div className="flex justify-between mb-1">
              <span className="text-sm font-medium">Уровень {userLevel}</span>
              <span className="text-sm text-muted-foreground">{Math.floor(userExp)}/{Math.floor(nextLevelExp)} XP</span>
            </div>
            <Progress value={(userExp / nextLevelExp) * 100} className="h-2" />
            <p className="text-xs text-muted-foreground mt-1">
              Используйте еще {formatBytes(nextLevelExp * 1024 * 1024 - userExp * 1024 * 1024)} для следующего уровня
            </p>
          </div>
        </div>

        {/* Список достижений */}
        <div className="space-y-3">
          {achievements.map((achievement) => (
            <AchievementItem key={achievement.id} achievement={achievement} />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}