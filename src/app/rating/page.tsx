'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Crown, Medal, Star, TrendingUp, Users, Zap, Award } from 'lucide-react';
import { useApp } from '../../lib/context';

import { Badge } from '../../components/ui/badge';

interface RatingUser {
  username: string;
  totalXP: number;
  level: number;
  rank: string;
  trafficGB: number;
  achievementsCount: number;
  position: number;
}

export default function RatingPage() {
  const { currentUser } = useApp();
  const [ratingData, setRatingData] = useState<RatingUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<'xp' | 'traffic' | 'achievements'>('xp');

  // Загрузка данных рейтинга
  useEffect(() => {
    const loadRatingData = async () => {
      setLoading(true);
      try {
        // Загружаем реальные данные рейтинга из API
        const response = await fetch('/api/rating');
        const result = await response.json();

        if (result.success && result.data) {
          setRatingData(result.data);
        } else {
          console.error('Error loading rating:', result.error);
          // Показываем пустой список если нет данных
          setRatingData([]);
        }
      } catch (error) {
        console.error('Error loading rating data:', error);
        // В случае ошибки показываем пустой список
        setRatingData([]);
      } finally {
        setLoading(false);
      }
    };

    loadRatingData();
  }, []);

  // Получение иконки позиции
  const getPositionIcon = (position: number) => {
    switch (position) {
      case 1:
        return <Crown className="h-5 w-5 text-yellow-400" />;
      case 2:
        return <Medal className="h-5 w-5 text-gray-300" />;
      case 3:
        return <Award className="h-5 w-5 text-amber-600" />;
      default:
        return <span className="text-white/60 font-bold text-sm">#{position}</span>;
    }
  };

  // Получение цвета ранга
  const getRankColor = (rank: string) => {
    switch (rank) {
      case 'Легенда':
        return 'from-red-500 to-pink-600';
      case 'Инсайдер':
        return 'from-indigo-500 to-purple-600';
      case 'Техногуру':
        return 'from-cyan-400 to-blue-500';
      case 'Активный юзер':
        return 'from-orange-400 to-red-500';
      case 'Исследователь':
        return 'from-green-400 to-green-600';
      default:
        return 'from-gray-400 to-gray-600';
    }
  };

  // Сортировка данных по выбранному фильтру
  const sortedData = [...ratingData].sort((a, b) => {
    switch (activeFilter) {
      case 'xp':
        return b.totalXP - a.totalXP;
      case 'traffic':
        return b.trafficGB - a.trafficGB;
      case 'achievements':
        return b.achievementsCount - a.achievementsCount;
      default:
        return 0;
    }
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-white/60">Загрузка рейтинга...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br">
      <div className="max-w-md mx-auto p-4">
        {/* Заголовок */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-6 pt-4"
        >
          <div className="w-16 h-16 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Trophy className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">Рейтинг пользователей</h1>
          <p className="text-white/60 text-sm">Топ активных пользователей VPN</p>
        </motion.div>

        {/* Фильтры */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex gap-2 mb-6 p-1 bg-white/5 rounded-2xl backdrop-blur-sm border border-white/10"
        >
          {[
            { id: 'xp', label: 'XP', icon: Zap },
            { id: 'traffic', label: 'Трафик', icon: TrendingUp },
            { id: 'achievements', label: 'Достижения', icon: Star }
          ].map((filter) => {
            const Icon = filter.icon;
            return (
              <button
                key={filter.id}
                onClick={() => setActiveFilter(filter.id as any)}
                className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-sm font-medium transition-all ${activeFilter === filter.id
                  ? 'bg-white text-black shadow-lg'
                  : 'text-white/70 hover:text-white hover:bg-white/10'
                  }`}
              >
                <Icon className="h-4 w-4" />
                {filter.label}
              </button>
            );
          })}
        </motion.div>

        {/* Статистика */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-3 gap-3 mb-6"
        >
          <div className="bg-white/5 rounded-2xl p-4 text-center border border-white/10">
            <Users className="h-6 w-6 text-blue-400 mx-auto mb-2" />
            <div className="text-xl font-bold text-white">{ratingData.length}</div>
            <div className="text-xs text-white/60">Пользователей</div>
          </div>
          <div className="bg-white/5 rounded-2xl p-4 text-center border border-white/10">
            <TrendingUp className="h-6 w-6 text-green-400 mx-auto mb-2" />
            <div className="text-xl font-bold text-white">
              {Math.round(ratingData.reduce((sum, user) => sum + user.trafficGB, 0))}
            </div>
            <div className="text-xs text-white/60">Общий ГБ</div>
          </div>
          <div className="bg-white/5 rounded-2xl p-4 text-center border border-white/10">
            <Star className="h-6 w-6 text-yellow-400 mx-auto mb-2" />
            <div className="text-xl font-bold text-white">
              {ratingData.reduce((sum, user) => sum + user.achievementsCount, 0)}
            </div>
            <div className="text-xs text-white/60">Достижений</div>
          </div>
        </motion.div>

        {/* Список рейтинга */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="space-y-3"
        >
          {sortedData.length === 0 ? (
            <div className="text-center py-12">
              <Trophy className="h-12 w-12 text-white/30 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-white mb-2">Рейтинг пуст</h3>
              <p className="text-white/60 text-sm">
                Пока нет пользователей с активностью. Начните использовать VPN, чтобы попасть в рейтинг!
              </p>
            </div>
          ) : (
            sortedData.map((user, index) => {
              const isCurrentUser = user.username === currentUser?.username;
              const position = index + 1;

              return (
                <motion.div
                  key={user.username}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 * index }}
                  className={`relative overflow-hidden bg-gradient-to-r from-white/10 to-white/5 backdrop-blur-sm border rounded-2xl p-4 transition-all hover:from-white/15 hover:to-white/10 ${isCurrentUser
                    ? 'border-blue-400/50 ring-1 ring-blue-400/30'
                    : 'border-white/10'
                    }`}
                >
                  {/* Позиция и аватар */}
                  <div className="flex items-center gap-4">
                    <div className="flex items-center justify-center w-12 h-12 bg-white/10 rounded-2xl">
                      {getPositionIcon(position)}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className={`font-medium truncate ${isCurrentUser ? 'text-blue-400' : 'text-white'
                          }`}>
                          {user.username}
                          {isCurrentUser && (
                            <span className="ml-2 text-xs text-blue-400">(Вы)</span>
                          )}
                        </h3>
                        <Badge className={`bg-gradient-to-r ${getRankColor(user.rank)} text-white border-0 text-xs px-2 py-0.5`}>
                          LVL {user.level}
                        </Badge>
                      </div>

                      <div className="text-xs text-white/60 mb-2">{user.rank}</div>

                      {/* Статистика */}
                      <div className="grid grid-cols-3 gap-2 text-xs">
                        <div className="text-center">
                          <div className="text-white font-medium">{user.totalXP.toLocaleString()}</div>
                          <div className="text-white/50">XP</div>
                        </div>
                        <div className="text-center">
                          <div className="text-white font-medium">{user.trafficGB.toFixed(1)}</div>
                          <div className="text-white/50">ГБ</div>
                        </div>
                        <div className="text-center">
                          <div className="text-white font-medium">{user.achievementsCount}</div>
                          <div className="text-white/50">Достижений</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Декоративный элемент для топ-3 */}
                  {position <= 3 && (
                    <div className={`absolute top-0 right-0 w-20 h-1 bg-gradient-to-r ${position === 1 ? 'from-yellow-400 to-orange-500' :
                      position === 2 ? 'from-gray-300 to-gray-400' :
                        'from-amber-600 to-amber-700'
                      }`} />
                  )}
                </motion.div>
              );
            }))}
        </motion.div>

        {/* Информация о рангах */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-6 space-y-4"
        >
          {/* Как попасть в топ */}
          <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-400/20 rounded-2xl p-4">
            <div className="text-center">
              <Trophy className="h-6 w-6 text-blue-400 mx-auto mb-2" />
              <div className="text-sm text-white/80 font-medium mb-1">Как попасть в топ?</div>
              <div className="text-xs text-white/60">
                Используйте VPN активно, выполняйте достижения и оставляйте отзывы!
              </div>
            </div>
          </div>

          {/* Система рангов */}
          <div className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-400/20 rounded-2xl p-4">
            <div className="text-center mb-3">
              <Crown className="h-6 w-6 text-purple-400 mx-auto mb-2" />
              <div className="text-sm text-white/80 font-medium">Система рангов</div>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-gradient-to-r from-gray-400 to-gray-600 rounded-full"></div>
                  <span className="text-white/70">Новичок</span>
                  <span className="text-white/40 text-[10px]">(0-4 lvl)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-gradient-to-r from-green-400 to-green-600 rounded-full"></div>
                  <span className="text-white/70">Исследователь</span>
                  <span className="text-white/40 text-[10px]">(5-14 lvl)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-gradient-to-r from-orange-400 to-red-500 rounded-full"></div>
                  <span className="text-white/70">Активный юзер</span>
                  <span className="text-white/40 text-[10px]">(15-24 lvl)</span>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full"></div>
                  <span className="text-white/70">Техногуру</span>
                  <span className="text-white/40 text-[10px]">(25-34 lvl)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full"></div>
                  <span className="text-white/70">Инсайдер</span>
                  <span className="text-white/40 text-[10px]">(35-49 lvl)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-gradient-to-r from-red-500 to-pink-600 rounded-full"></div>
                  <span className="text-white/70">Легенда</span>
                  <span className="text-white/40 text-[10px]">(50+ lvl)</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>


    </div>
  );
}