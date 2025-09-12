'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Trophy, Target, Gift, TrendingUp, Crown, Clock, CheckCircle, Users, Settings, Zap, Calendar, Globe, Shield } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { getRarityColor } from '../../lib/utils';
import { Achievement, AchievementCategory } from '../../types/gamification';
import { useUserXP } from '../../hooks/useUserXP';
import { XPNotification } from './xp-notification';

interface AchievementsDashboardProps {
    achievements: Achievement[];
    categories: AchievementCategory[];
    loading: boolean;
    onClaimReward: (achievementId: string) => Promise<boolean | { success: boolean; xpGained?: number }>;
    username?: string;
}

export function AchievementsDashboard({
    achievements,
    categories,
    loading,
    onClaimReward,
    username
}: AchievementsDashboardProps) {
    const [activeCategory, setActiveCategory] = useState<string>('ready');
    const [claimingReward, setClaimingReward] = useState<string | null>(null);
    const [xpNotification, setXpNotification] = useState<{
        xpGained: number;
        source: 'traffic' | 'achievement' | 'feedback';
        visible: boolean;
    }>({ xpGained: 0, source: 'traffic', visible: false });
    
    // Используем хук для получения полных XP данных включая трафик
    const { xpData, loading: xpLoading } = useUserXP(username);
    
    // Отслеживаем изменения XP для показа уведомлений
    const [previousXP, setPreviousXP] = useState<number>(0);
    
    // Добавляем отладочную информацию
    React.useEffect(() => {
        console.log('[ACHIEVEMENTS] Dashboard data:', {
            achievements: achievements?.length || 0,
            categories: categories?.length || 0,
            loading,
            username,
            xpData
        });
    }, [achievements, categories, loading, username, xpData]);
    
    React.useEffect(() => {
        if (xpData?.totalXP && previousXP > 0 && xpData.totalXP > previousXP) {
            const xpGained = xpData.totalXP - previousXP;
            setXpNotification({
                xpGained,
                source: 'traffic', // По умолчанию считаем что XP от трафика
                visible: true
            });
        }
        if (xpData?.totalXP) {
            setPreviousXP(xpData.totalXP);
        }
    }, [xpData?.totalXP, previousXP]);

    // Функция для получения иконки категории
    const getCategoryIcon = (iconName: string) => {
        const icons: { [key: string]: any } = {
            Clock, Zap, TrendingUp, Users, Settings, Crown, Calendar, Globe, Shield
        };
        return icons[iconName] || Trophy;
    };

    // Статистика
    const totalAchievements = achievements.length;
    const completedAchievements = achievements.filter(a => a.completed === true).length;
    const completionPercentage = totalAchievements > 0
        ? Math.round((completedAchievements / totalAchievements) * 100)
        : 0;
    // Расчет общей ценности наград (если понадобится в будущем)
    // const totalRewardValue = achievements.filter(a => a.completed === true)...

    // Используем реальные XP данные из API включая трафик
    const totalXP = xpData?.totalXP || 0;
    const currentLevel = xpData?.currentLevel || 1;
    const nextLevelXP = xpData?.nextLevelXP || 500;
    const progressToNextLevel = xpData?.progressToNextLevel || 0;
    const currentRankFromXP = xpData?.rank || { name: 'Новичок', color: 'from-gray-400 to-gray-600' };

    // Получение ранга по проценту выполнения
    const getRankByCompletion = (percentage: number) => {
        if (percentage >= 90) return { name: 'Легенда', icon: Crown, color: 'from-red-500 to-pink-600' };
        if (percentage >= 75) return { name: 'Инсайдер', icon: Crown, color: 'from-indigo-500 to-purple-600' };
        if (percentage >= 60) return { name: 'Техногуру', icon: Trophy, color: 'from-cyan-400 to-blue-500' };
        if (percentage >= 40) return { name: 'Активный юзер', icon: Trophy, color: 'from-orange-400 to-red-500' };
        if (percentage >= 20) return { name: 'Исследователь', icon: Target, color: 'from-green-400 to-green-600' };
        return { name: 'Новичок', icon: TrendingUp, color: 'from-gray-400 to-gray-600' };
    };

    // Используем ранг из XP системы, но оставляем иконку из старой системы для совместимости
    const achievementRank = getRankByCompletion(completionPercentage);
    const currentRank = {
        ...currentRankFromXP,
        icon: achievementRank.icon // Используем иконку из системы достижений
    };
    const RankIcon = currentRank.icon;

    // Фильтрация достижений по категории
    const filteredAchievements = activeCategory === 'ready'
        ? achievements.filter(a => a.completed === true && a.claimed !== true)
        : achievements.filter(a => a.category === activeCategory);

    // Группировка по статусу для лучшего UX
    const groupedAchievements = {
        available: achievements.filter(a => a.completed === true && a.claimed !== true),
        inProgress: achievements.filter(a => a.completed !== true),
        claimed: achievements.filter(a => a.claimed === true)
    };

    // Обработчик получения награды
    const handleClaimReward = async (achievementId: string) => {
        setClaimingReward(achievementId);
        try {
            const result = await onClaimReward(achievementId);
            if (result && typeof result === 'object' && 'success' in result) {
                // Новый формат с информацией о XP
                if (result.success && result.xpGained && result.xpGained > 0) {
                    setXpNotification({
                        xpGained: result.xpGained,
                        source: 'achievement',
                        visible: true
                    });
                }
            } else if (result === true) {
                // Старый формат - показываем базовое уведомление
                const achievement = achievements.find(a => a.id === achievementId);
                if (achievement && achievement.reward.type === 'status_points') {
                    setXpNotification({
                        xpGained: achievement.reward.value,
                        source: 'achievement',
                        visible: true
                    });
                }
            }
        } finally {
            setClaimingReward(null);
        }
    };

    // Рендер кнопки получения награды
    const renderClaimButton = (achievement: Achievement) => {
        const isClaiming = claimingReward === achievement.id;

        if (achievement.claimed === true) {
            return (
                <Badge className="bg-green-500/20 text-green-400 border-green-500/30 text-xs">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Получено
                </Badge>
            );
        }

        if (achievement.completed !== true) {
            return (
                <Badge className="bg-gray-500/20 text-gray-400 border-gray-500/30 text-xs">
                    <Clock className="h-3 w-3 mr-1" />
                    В процессе
                </Badge>
            );
        }

        return (
            <Button
                size="sm"
                variant="default"
                onClick={() => handleClaimReward(achievement.id)}
                disabled={isClaiming}
                className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white border-0"
            >
                {isClaiming ? (
                    <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white mr-1" />
                ) : (
                    <Gift className="h-3 w-3 mr-1" />
                )}
                {isClaiming ? 'Получение...' : 'Получить'}
            </Button>
        );
    };

    if (loading || xpLoading) {
        return (
            <motion.div 
                className="space-y-6"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
            >
                {/* Скелетон для блока уровня */}
                <div className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm border border-white/20 rounded-3xl p-6">
                    <div className="text-center">
                        <div className="w-16 h-16 bg-white/10 rounded-2xl mx-auto mb-4 animate-pulse"></div>
                        <div className="h-6 bg-white/10 rounded-lg w-32 mx-auto mb-2 animate-pulse"></div>
                        <div className="h-4 bg-white/10 rounded-lg w-20 mx-auto mb-4 animate-pulse"></div>
                        <div className="flex justify-center gap-2 mb-4">
                            <div className="h-6 bg-white/10 rounded-full w-16 animate-pulse"></div>
                            <div className="h-6 bg-white/10 rounded-full w-20 animate-pulse"></div>
                        </div>
                        <div className="h-3 bg-white/10 rounded-full w-full animate-pulse"></div>
                    </div>
                </div>
                
                {/* Скелетон для блока достижений */}
                <div className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm border border-white/20 rounded-3xl p-6">
                    <div className="flex gap-2 mb-6">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="h-10 bg-white/10 rounded-xl w-32 animate-pulse"></div>
                        ))}
                    </div>
                    <div className="space-y-3">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="bg-white/5 rounded-2xl p-4">
                                <div className="flex justify-between items-start mb-3">
                                    <div className="flex-1">
                                        <div className="h-5 bg-white/10 rounded w-48 mb-2 animate-pulse"></div>
                                        <div className="h-4 bg-white/10 rounded w-64 animate-pulse"></div>
                                    </div>
                                    <div className="h-8 bg-white/10 rounded-lg w-20 animate-pulse"></div>
                                </div>
                                <div className="h-2 bg-white/10 rounded-full w-full animate-pulse"></div>
                            </div>
                        ))}
                    </div>
                </div>
            </motion.div>
        );
    }

    return (
        <motion.div 
            className="space-y-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
        >
            {/* Красивый блок с уровнем и статусом */}
            <motion.div 
                className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm border border-white/20 rounded-3xl p-6"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: 0.1 }}
            >
                {/* Заголовок с иконкой и статусом */}
                <div className="text-center mb-6">
                    <div className={`w-16 h-16 bg-gradient-to-br ${currentRank.color} rounded-2xl flex items-center justify-center text-white shadow-lg mx-auto mb-4`}>
                        <RankIcon className="h-8 w-8" />
                    </div>

                    <div className="mb-3">
                        <h2 className="text-2xl font-medium text-white mb-1">Достижения</h2>
                        <p className="text-white/60 text-sm">{currentRank.name}</p>
                    </div>

                    {/* Уровень и XP */}
                    <div className="flex items-center justify-center gap-3 mb-4">
                        <Badge className={`bg-gradient-to-r ${currentRank.color} text-white border-0 px-3 py-1 text-xs font-medium`}>
                            LVL {currentLevel}
                        </Badge>
                        <div className="text-white/70 text-sm">
                            {totalXP.toLocaleString()} XP
                        </div>
                        <div className="text-white/50 text-xs">
                            → {nextLevelXP - totalXP} до {currentLevel + 1} уровня
                        </div>
                    </div>

                    {/* Детальная разбивка XP */}
                    {xpData?.breakdown && (
                        <div className="grid grid-cols-2 gap-2 mb-4 text-xs">
                            <div className="bg-white/5 rounded-lg p-2 text-center border border-blue-400/20">
                                <div className="text-blue-400 font-medium">{xpData.breakdown.trafficXP} XP</div>
                                <div className="text-white/60">Трафик</div>
                                <div className="text-blue-300/60 text-[10px] mt-1">+10 XP/ГБ</div>
                            </div>
                            <div className="bg-white/5 rounded-lg p-2 text-center border border-green-400/20">
                                <div className="text-green-400 font-medium">{xpData.breakdown.achievementXP} XP</div>
                                <div className="text-white/60">Достижения</div>
                            </div>
        
                        </div>
                    )}
                </div>

                {/* Прогресс до следующего уровня */}
                <div className="p-4 bg-gradient-to-r from-white/5 to-white/10 rounded-2xl border border-white/10 mb-6">
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                            <div className="w-6 h-6 bg-gradient-to-r from-blue-400 to-purple-400 rounded-lg flex items-center justify-center">
                                <TrendingUp className="h-3 w-3 text-white" />
                            </div>
                            <span className="text-white font-medium text-sm">Следующий уровень</span>
                        </div>
                        <div className="text-right">
                            <div className="text-white/80 text-xs font-medium">
                                {Math.round((progressToNextLevel / 500) * 100)}%
                            </div>
                        </div>
                    </div>

                    <div className="w-full bg-white/10 rounded-full h-3 overflow-hidden">
                        <motion.div
                            className="bg-gradient-to-r from-blue-400 to-purple-400 h-3 rounded-full relative"
                            initial={{ width: 0 }}
                            animate={{ width: `${(progressToNextLevel / 500) * 100}%` }}
                            transition={{ duration: 1.5, ease: "easeOut" }}
                        >
                            <div className="absolute inset-0 bg-white/20 rounded-full animate-pulse opacity-50"></div>
                        </motion.div>
                    </div>
                </div>
            </motion.div>

            {/* Основной блок достижений */}
            <motion.div 
                className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm border border-white/20 rounded-3xl p-6"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: 0.2 }}
            >
                {/* Красивые вкладки по категориям */}
                <div className="flex flex-wrap gap-2 mb-6">
                    <motion.button
                        onClick={() => setActiveCategory('ready')}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                            activeCategory === 'ready'
                                ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-lg'
                                : 'bg-white/10 text-white hover:bg-white/20'
                        }`}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                    >
                        <Gift className="h-4 w-4" />
                        Готово к получению ({groupedAchievements.available.length})
                    </motion.button>

                    {categories.map((category) => {
                        const CategoryIcon = getCategoryIcon(category.icon);
                        const categoryAchievements = achievements.filter(a => a.category === category.id);
                        const categoryCompleted = categoryAchievements.filter(a => a.completed === true).length;

                        return (
                            <motion.button
                                key={category.id}
                                onClick={() => setActiveCategory(category.id)}
                                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                                    activeCategory === category.id
                                        ? 'bg-white text-black shadow-lg'
                                        : 'bg-white/10 text-white hover:bg-white/20'
                                }`}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                <CategoryIcon className="h-4 w-4" />
                                <span className="hidden sm:inline">{category.name}</span>
                                <Badge className={`text-xs px-2 py-0.5 ${
                                    activeCategory === category.id
                                        ? 'bg-black/10 text-black'
                                        : 'bg-white/20 text-white'
                                }`}>
                                    {categoryCompleted}/{categoryAchievements.length}
                                </Badge>
                            </motion.button>
                        );
                    })}
                </div>

                {/* Контент для выбранной категории */}
                {activeCategory === 'ready' ? (
                    <div className="space-y-6">
                        {/* Готовые к получению */}
                        {groupedAchievements.available.length > 0 ? (
                            <div>
                                <h3 className="text-lg font-medium text-white mb-4 flex items-center gap-2">
                                    <Gift className="h-5 w-5 text-green-400" />
                                    Готово к получению ({groupedAchievements.available.length})
                                </h3>
                                <div className="space-y-3">
                                    {groupedAchievements.available.map((achievement) => (
                                        <AchievementCard
                                            key={achievement.id}
                                            achievement={achievement}
                                            renderClaimButton={renderClaimButton}
                                        />
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <div className="text-center py-12">
                                <Gift className="h-12 w-12 text-white/30 mx-auto mb-4" />
                                <h3 className="text-lg font-medium text-white mb-2">Нет готовых наград</h3>
                                <p className="text-white/60 text-sm">
                                    Выполните больше достижений, чтобы получить награды!
                                </p>
                            </div>
                        )}
                    </div>
                ) : (
                    // Контент для конкретной категории
                    <div className="space-y-4">
                        {(() => {
                            const category = categories.find(c => c.id === activeCategory);
                            if (!category) return null;

                            return (
                                <>
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className={`w-10 h-10 bg-gradient-to-r ${category.color} rounded-xl flex items-center justify-center`}>
                                            {React.createElement(getCategoryIcon(category.icon), { className: "h-5 w-5 text-white" })}
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-medium text-white">{category.name}</h3>
                                            <p className="text-white/60 text-sm">{category.description}</p>
                                        </div>
                                    </div>

                                    <div className="space-y-3">
                                        {filteredAchievements.map((achievement) => (
                                            <AchievementCard
                                                key={achievement.id}
                                                achievement={achievement}
                                                renderClaimButton={renderClaimButton}
                                            />
                                        ))}
                                    </div>
                                </>
                            );
                        })()}
                    </div>
                )}
            </motion.div>

            {/* Уведомление о получении XP */}
            <XPNotification
                xpGained={xpNotification.xpGained}
                source={xpNotification.source}
                isVisible={xpNotification.visible}
                onClose={() => setXpNotification(prev => ({ ...prev, visible: false }))}
            />
        </motion.div>
    );
}

// Компонент карточки достижения
function AchievementCard({
    achievement,
    renderClaimButton
}: {
    achievement: Achievement;
    renderClaimButton: (achievement: Achievement) => React.ReactNode;
}) {
    return (
        <motion.div
            className={`relative overflow-hidden bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-4 transition-all hover:bg-white/10 ${
                achievement.completed === true ? 'ring-1 ring-white/20' : ''
            }`}
            whileHover={{ scale: 1.01 }}
            layout
        >
            <div className={`absolute top-0 right-0 w-20 h-1 bg-gradient-to-r ${getRarityColor(achievement.rarity)}`}></div>

            <div className="flex items-start justify-between mb-3">
                <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-white text-base mb-1">{achievement.title}</h4>
                    <p className="text-sm text-white/60">{achievement.description}</p>
                </div>
                <div className="ml-4 flex-shrink-0">
                    {renderClaimButton(achievement)}
                </div>
            </div>

            <div className="space-y-2">
                <div className="w-full bg-white/10 rounded-full h-2">
                    <motion.div
                        className={`${achievement.completed === true ? 'bg-green-400' : 'bg-gradient-to-r from-blue-400 to-purple-400'} h-2 rounded-full`}
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(Math.max(((achievement.progress || 0) / achievement.requirements.value) * 100, 0), 100)}%` }}
                        transition={{ duration: 1.2, ease: "easeOut" }}
                    />
                </div>

                <div className="flex justify-between items-center text-xs">
                    <span className="text-white/60">
                        {Math.floor(achievement.progress || 0)} / {achievement.requirements.value}
                    </span>
                    <span className="text-white/80 font-medium flex items-center gap-1">
                        <Trophy className="h-3 w-3" />
                        {achievement.reward.description}
                    </span>
                </div>
            </div>
        </motion.div>
    );
}