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
  }).map((user, index) => ({ ...user, position: index + 1 })); // Обновляем позиции после сортировки

  // Логирование для отладки
  useEffect(() => {
    if (sortedData.length > 0) {
      console.log('[RATING] Сортировка изменена:', activeFilter);
      console.log('[RATING] Топ-3 пользователя:', sortedData.slice(0, 3).map(u => ({
        username: u.username,
        xp: u.totalXP,
        traffic: u.trafficGB,
        achievements: u.achievementsCount
      })));
    }
  }, [activeFilter, sortedData]);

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
      <div className="max-w-md mx-auto p-3 sm:p-4 pb-32">
        {/* Заголовок */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-4 pt-2"
        >
          <div className="w-12 h-12 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-lg">
            <Trophy className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-xl font-bold text-white mb-1">Рейтинг пользователей</h1>
          <p className="text-white/60 text-xs px-4">
            Сортировка по: {
              activeFilter === 'xp' ? 'Опыту (XP)' :
              activeFilter === 'traffic' ? 'Трафику (ГБ)' :
              'Достижениям'
            }
          </p>
        </motion.div>

        {/* Фильтры */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex gap-1 mb-4 p-1 bg-white/5 rounded-xl backdrop-blur-sm border border-white/10"
        >
          {[
            { id: 'xp' as const, label: 'XP', icon: Zap },
            { id: 'traffic' as const, label: 'Трафик', icon: TrendingUp },
            { id: 'achievements' as const, label: 'Достижения', icon: Star }
          ].map((filter) => {
            const Icon = filter.icon;
            const isActive = activeFilter === filter.id;
            
            return (
              <motion.button
                key={filter.id}
                onClick={() => {
                  console.log('[RATING] Переключение фильтра на:', filter.id);
                  console.log('[RATING] Текущие данные:', ratingData.slice(0, 3));
                  setActiveFilter(filter.id);
                }}
                className={`flex-1 flex items-center justify-center gap-1 py-2 px-2 rounded-lg text-xs font-medium transition-all ${isActive
                  ? 'bg-white text-black shadow-lg'
                  : 'text-white/70 hover:text-white hover:bg-white/10'
                  }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Icon className="h-3 w-3" />
                <span className="hidden xs:inline">{filter.label}</span>
              </motion.button>
            );
          })}
        </motion.div>

        {/* Статистика */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-3 gap-2 mb-4"
        >
          <div className="bg-white/5 rounded-xl p-3 text-center border border-white/10">
            <Users className="h-4 w-4 text-blue-400 mx-auto mb-1" />
            <div className="text-lg font-bold text-white">{ratingData.length}</div>
            <div className="text-[10px] text-white/60 leading-tight">Пользователей</div>
          </div>
          <div className="bg-white/5 rounded-xl p-3 text-center border border-white/10">
            <TrendingUp className="h-4 w-4 text-green-400 mx-auto mb-1" />
            <div className="text-lg font-bold text-white">
              {Math.round(ratingData.reduce((sum, user) => sum + user.trafficGB, 0))}
            </div>
            <div className="text-[10px] text-white/60 leading-tight">Общий ГБ</div>
          </div>
          <div className="bg-white/5 rounded-xl p-3 text-center border border-white/10">
            <Star className="h-4 w-4 text-yellow-400 mx-auto mb-1" />
            <div className="text-lg font-bold text-white">
              {ratingData.reduce((sum, user) => sum + user.achievementsCount, 0)}
            </div>
            <div className="text-[10px] text-white/60 leading-tight">Достижений</div>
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
            <div className="text-center py-8">
              <Trophy className="h-8 w-8 text-white/30 mx-auto mb-3" />
              <h3 className="text-sm font-medium text-white mb-2">Рейтинг пуст</h3>
              <p className="text-white/60 text-xs px-4 leading-relaxed">
                Пока нет пользователей с активностью. Начните использовать VPN, чтобы попасть в рейтинг!
              </p>
            </div>
          ) : (
            sortedData.map((user, index) => {
              const isCurrentUser = user.username === currentUser?.username;
              const position = user.position;

              return (
                <motion.div
                  key={`${user.username}-${activeFilter}-${position}`}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 * index }}
                  className={`relative overflow-hidden bg-gradient-to-r from-white/10 to-white/5 backdrop-blur-sm border rounded-xl p-3 transition-all hover:from-white/15 hover:to-white/10 ${isCurrentUser
                    ? 'border-blue-400/50 ring-1 ring-blue-400/30'
                    : 'border-white/10'
                    }`}
                >
                  {/* Позиция и аватар */}
                  <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center w-10 h-10 bg-white/10 rounded-xl flex-shrink-0">
                      {getPositionIcon(position)}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className={`font-medium text-sm truncate max-w-[120px] ${isCurrentUser ? 'text-blue-400' : 'text-white'
                          }`}>
                          {user.username}
                        </h3>
                        {isCurrentUser && (
                          <span className="text-[10px] text-blue-400 bg-blue-400/20 px-1 py-0.5 rounded">(Вы)</span>
                        )}
                        <Badge className={`bg-gradient-to-r ${getRankColor(user.rank)} text-white border-0 text-[10px] px-1.5 py-0.5 ml-auto flex-shrink-0`}>
                          LVL {user.level}
                        </Badge>
                      </div>

                      <div className="text-[10px] text-white/60 mb-2 truncate">{user.rank}</div>

                      {/* Статистика */}
                      <div className="grid grid-cols-3 gap-1 text-[10px]">
                        <div className={`text-center p-1.5 rounded-md transition-all ${activeFilter === 'xp' ? 'bg-blue-500/20 border border-blue-400/30' : ''}`}>
                          <div className={`font-medium text-xs ${activeFilter === 'xp' ? 'text-blue-400' : 'text-white'}`}>
                            {user.totalXP > 999 ? `${(user.totalXP / 1000).toFixed(1)}k` : user.totalXP.toLocaleString()}
                          </div>
                          <div className={`text-[9px] ${activeFilter === 'xp' ? 'text-blue-300/70' : 'text-white/50'}`}>XP</div>
                        </div>
                        <div className={`text-center p-1.5 rounded-md transition-all ${activeFilter === 'traffic' ? 'bg-green-500/20 border border-green-400/30' : ''}`}>
                          <div className={`font-medium text-xs ${activeFilter === 'traffic' ? 'text-green-400' : 'text-white'}`}>
                            {user.trafficGB.toFixed(1)}
                          </div>
                          <div className={`text-[9px] ${activeFilter === 'traffic' ? 'text-green-300/70' : 'text-white/50'}`}>ГБ</div>
                        </div>
                        <div className={`text-center p-1.5 rounded-md transition-all ${activeFilter === 'achievements' ? 'bg-yellow-500/20 border border-yellow-400/30' : ''}`}>
                          <div className={`font-medium text-xs ${activeFilter === 'achievements' ? 'text-yellow-400' : 'text-white'}`}>
                            {user.achievementsCount}
                          </div>
                          <div className={`text-[9px] ${activeFilter === 'achievements' ? 'text-yellow-300/70' : 'text-white/50'}`}>Достижений</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Декоративный элемент для топ-3 */}
                  {position <= 3 && (
                    <div className={`absolute top-0 right-0 w-16 h-1 bg-gradient-to-r ${position === 1 ? 'from-yellow-400 to-orange-500' :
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
          className="mt-4 space-y-3"
        >
          {/* Как попасть в топ */}
          <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-400/20 rounded-xl p-3">
            <div className="text-center">
              <Trophy className="h-4 w-4 text-blue-400 mx-auto mb-2" />
              <div className="text-xs text-white/80 font-medium mb-1">Как попасть в топ?</div>
              <div className="text-[10px] text-white/60 leading-relaxed px-2">
                Используйте VPN активно, выполняйте достижения и оставляйте отзывы!
              </div>
            </div>
          </div>

          {/* Система рангов */}
          <div className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-400/20 rounded-xl p-3">
            <div className="text-center mb-3">
              <Crown className="h-4 w-4 text-purple-400 mx-auto mb-2" />
              <div className="text-xs text-white/80 font-medium">Система рангов</div>
            </div>
            <div className="grid grid-cols-1 gap-2 text-[10px]">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-gradient-to-r from-gray-400 to-gray-600 rounded-full"></div>
                    <span className="text-white/70">Новичок</span>
                  </div>
                  <span className="text-white/40">(0-4 lvl)</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-gradient-to-r from-green-400 to-green-600 rounded-full"></div>
                    <span className="text-white/70">Исследователь</span>
                  </div>
                  <span className="text-white/40">(5-14 lvl)</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-gradient-to-r from-orange-400 to-red-500 rounded-full"></div>
                    <span className="text-white/70">Активный юзер</span>
                  </div>
                  <span className="text-white/40">(15-24 lvl)</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full"></div>
                    <span className="text-white/70">Техногуру</span>
                  </div>
                  <span className="text-white/40">(25-34 lvl)</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full"></div>
                    <span className="text-white/70">Инсайдер</span>
                  </div>
                  <span className="text-white/40">(35-49 lvl)</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-gradient-to-r from-red-500 to-pink-600 rounded-full"></div>
                    <span className="text-white/70">Легенда</span>
                  </div>
                  <span className="text-white/40">(50+ lvl)</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}