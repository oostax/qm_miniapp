// Полная функциональная система геймификации с реальными наградами
'use client';

import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Shield, Globe, Lock, Star, Crown, Target, Trophy, Gift, Clock, CheckCircle, MessageSquare, Calendar, Zap, TrendingUp } from 'lucide-react';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { FeedbackModal } from './feedback-modal';
import { getRarityColor } from '../../lib/utils';

interface GamificationProps {
    currentUser: any;
    onUserUpdate?: () => void;
}

interface Achievement {
    id: string;
    title: string;
    description: string;
    progress: number;
    maxProgress: number;
    completed: boolean;
    claimed: boolean;
    reward: {
        type: string;
        value: number;
        description: string;
    };
    rarity: string;
    category: string;
}

interface MonthlyGoal {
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

export function EconomicalGamification({ currentUser, onUserUpdate }: GamificationProps) {
    const [loading, setLoading] = useState(false);
    const [userProgress, setUserProgress] = useState<any>(null);
    const [claimingReward, setClaimingReward] = useState<string | null>(null);
    const [showFeedbackModal, setShowFeedbackModal] = useState(false);

    // Загружаем прогресс пользователя
    useEffect(() => {
        if (currentUser?.username) {
            loadUserProgress();
        }
    }, [currentUser?.username]);

    const loadUserProgress = async () => {
        try {
            setLoading(true);
            const response = await fetch(`/api/gamification/user-progress?username=${currentUser.username}`);
            const result = await response.json();

            if (result.success) {
                setUserProgress(result.data);
            } else {
                toast.error('Ошибка загрузки прогресса');
            }
        } catch (error) {
            console.error('Error loading user progress:', error);
            toast.error('Ошибка загрузки данных');
        } finally {
            setLoading(false);
        }
    };

    // Функция для получения награды
    const claimReward = async (achievementId: string, rewardType: string, rewardValue: number) => {
        try {
            setClaimingReward(achievementId);

            const response = await fetch('/api/gamification/claim-reward', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    username: currentUser.username,
                    rewardType,
                    rewardValue,
                    achievementId
                }),
            });

            const result = await response.json();

            if (result.success) {
                toast.success(result.message || 'Награда получена!');

                // Обновляем прогресс пользователя
                await loadUserProgress();

                // Уведомляем родительский компонент об обновлении
                if (onUserUpdate) {
                    onUserUpdate();
                }
            } else {
                toast.error(result.error || 'Ошибка получения награды');
            }
        } catch (error) {
            console.error('Error claiming reward:', error);
            toast.error('Ошибка получения награды');
        } finally {
            setClaimingReward(null);
        }
    };

    if (loading || !userProgress) {
        return (
            <div className="flex justify-center items-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
            </div>
        );
    }

    const { user, status, monthlyGoals, achievements, statistics } = userProgress;

    // Функция для получения описания статуса
    const getStatusDescription = (statusName: string): string => {
        const descriptions: { [key: string]: string } = {
            'Новичок': 'Только начинаете свой путь в мире VPN',
            'Активный юзер': 'Регулярно используете наш сервис',
            'Техногуру': 'Опытный пользователь с глубокими знаниями',
            'Инсайдер': 'Эксперт с эксклюзивными привилегиями',
            'Легенда': 'Максимальный статус с полным доступом'
        };
        return descriptions[statusName] || 'Пользователь VPN сервиса';
    };

    // Получаем данные статуса из API
    const getStatusDisplay = (statusData: any) => {
        // Маппинг старых названий на новые
        const nameMapping: { [key: string]: string } = {
            'Постоянный': 'Активный юзер',
            'Верный': 'Техногуру',
            'Элитный': 'Инсайдер',
            'Легендарный': 'Легенда'
        };

        // Получаем новое название или оставляем старое
        const displayName = nameMapping[statusData.name] || statusData.name;

        const statusConfig = {
            'Новичок': {
                color: 'from-gray-400 to-gray-500',
                icon: <Shield className="h-5 w-5" />
            },
            'Активный юзер': {
                color: 'from-blue-400 to-blue-500',
                icon: <Globe className="h-5 w-5" />
            },
            'Техногуру': {
                color: 'from-green-400 to-green-500',
                icon: <Lock className="h-5 w-5" />
            },
            'Инсайдер': {
                color: 'from-purple-400 to-purple-500',
                icon: <Star className="h-5 w-5" />
            },
            'Легенда': {
                color: 'from-yellow-400 to-orange-400',
                icon: <Crown className="h-5 w-5" />
            }
        };

        const config = statusConfig[displayName as keyof typeof statusConfig] || statusConfig['Новичок'];

        return {
            ...config,
            displayName // Добавляем отображаемое название
        };
    };

    const currentStatusDisplay = getStatusDisplay(status.current);

    // Функция для рендера кнопки получения награды
    const renderClaimButton = (item: Achievement | MonthlyGoal, isGoal = false) => {
        const isClaiming = claimingReward === item.id;

        // Специальная обработка для цели отзыва
        if (item.id === 'feedback_goal' && !item.completed) {
            return (
                <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setShowFeedbackModal(true)}
                    className="bg-blue-500/20 text-blue-400 border-blue-500/30 hover:bg-blue-500/30"
                >
                    <MessageSquare className="h-3 w-3 mr-1" />
                    Оставить отзыв
                </Button>
            );
        }

        if (item.claimed) {
            return (
                <Badge className="bg-green-500/20 text-green-400 border-green-500/30 text-xs">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Получено
                </Badge>
            );
        }

        if (!item.completed) {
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
                onClick={() => claimReward(
                    isGoal ? `${item.id}_${(item as MonthlyGoal).month}` : item.id,
                    item.reward.type,
                    item.reward.value
                )}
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

    // Группируем достижения по категориям
    const achievementsByCategory = achievements.reduce((acc: any, achievement: Achievement) => {
        if (!acc[achievement.category]) {
            acc[achievement.category] = [];
        }
        acc[achievement.category].push(achievement);
        return acc;
    }, {});

    return (
        <div className="space-y-6">
            {/* Система статусов - компактный дизайн */}
            <div className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm border border-white/20 rounded-3xl p-6">

                {/* Новый дизайн статуса с контекстом */}
                <div className="text-center mb-6">
                    {/* Иконка статуса */}
                    <div className={`w-16 h-16 bg-gradient-to-br ${currentStatusDisplay.color} rounded-2xl flex items-center justify-center text-white shadow-lg mx-auto mb-4`}>
                        {currentStatusDisplay.icon}
                    </div>

                    {/* Название статуса с описанием */}
                    <div className="mb-3">
                        <h2 className="text-2xl font-medium text-white mb-1">{currentStatusDisplay.displayName}</h2>
                        <p className="text-white/60 text-sm">
                            {getStatusDescription(currentStatusDisplay.displayName)}
                        </p>
                    </div>

                    {/* Уровень с прогрессом */}
                    <div className="flex items-center justify-center gap-3">
                        <Badge className={`bg-gradient-to-r ${currentStatusDisplay.color} text-white border-0 px-3 py-1 text-xs font-medium`}>
                            LVL {status.current.level}
                        </Badge>
                        <div className="text-white/70 text-sm">
                            {user.totalPoints.toLocaleString()} XP
                        </div>
                        {status.next && (
                            <div className="text-white/50 text-xs">
                                → {Math.max(0, status.next.minPoints - user.totalPoints).toLocaleString()} до LVL {status.next.level}
                            </div>
                        )}
                    </div>
                </div>

                {/* Детальная статистика */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="text-center p-4 bg-white/5 rounded-2xl border border-white/10">
                        <div className="flex items-center justify-center mb-1">
                            <div className="text-xl font-medium text-white">{user.accountAge}</div>
                        </div>
                        <div className="text-xs text-white/60">дней с нами</div>
                    </div>

                    <div className="text-center p-4 bg-white/5 rounded-2xl border border-white/10">
                        <div className="flex items-center justify-center mb-1">
                            <div className="text-xl font-medium text-white">{user.totalPoints.toLocaleString()}</div>
                        </div>
                        <div className="text-xs text-white/60">опыта набрано</div>
                    </div>
                </div>

                {/* Прогресс до следующего уровня */}
                {status.next && (
                    <div className="p-4 bg-gradient-to-r from-white/5 to-white/10 rounded-2xl border border-white/10">
                        <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                                <div className="w-6 h-6 bg-gradient-to-r from-blue-400 to-purple-400 rounded-lg flex items-center justify-center">
                                    <TrendingUp className="h-3 w-3 text-white" />
                                </div>
                                <span className="text-white font-medium text-sm">Следующий уровень</span>
                            </div>
                            <div className="text-right">
                                <div className="text-white/80 text-xs font-medium">
                                    {Math.round(((user.totalPoints - status.current.minPoints) / (status.next.minPoints - status.current.minPoints)) * 100)}%
                                </div>
                            </div>
                        </div>

                        <div className="mb-3">
                            <div className="text-white/70 text-sm mb-1">
                                {getStatusDisplay(status.next).displayName} • LVL {status.next.level}
                            </div>
                            <div className="text-white/50 text-xs">
                                Осталось {Math.max(0, status.next.minPoints - user.totalPoints).toLocaleString()} XP
                            </div>
                        </div>

                        <div className="w-full bg-white/10 rounded-full h-3 overflow-hidden">
                            <motion.div
                                className="bg-gradient-to-r from-blue-400 to-purple-400 h-3 rounded-full relative"
                                initial={{ width: 0 }}
                                animate={{
                                    width: `${Math.min(Math.max(((user.totalPoints - status.current.minPoints) / (status.next.minPoints - status.current.minPoints)) * 100, 0), 100)}%`
                                }}
                                transition={{ duration: 1.5, ease: "easeOut" }}
                            >
                                <div className="absolute inset-0 bg-white/20 rounded-full animate-pulse opacity-50"></div>
                            </motion.div>
                        </div>
                    </div>
                )}
            </div>

            {/* Месячные цели */}
            <div className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm border border-white/20 rounded-3xl p-6">
                <h3 className="text-xl font-medium text-white mb-6 flex items-center gap-2">
                    <Target className="h-5 w-5" />
                    Месячные цели
                </h3>
                <div className="space-y-4">
                    {monthlyGoals.map((goal: MonthlyGoal) => (
                        <motion.div
                            key={goal.id}
                            className="p-4 bg-white/5 rounded-2xl border border-white/10 hover:bg-white/10 transition-all"
                            whileHover={{ scale: 1.02 }}
                            layout
                        >
                            {/* Заголовок и статус */}
                            <div className="flex items-start justify-between mb-3">
                                <div className="flex-1 min-w-0">
                                    <h4 className="text-white font-medium text-base mb-1">{goal.title}</h4>
                                    <p className="text-white/60 text-sm">{goal.description}</p>
                                </div>
                                <div className="flex flex-col items-end gap-2 ml-4 flex-shrink-0">
                                    <span className="text-xs text-white/60 whitespace-nowrap">
                                        {goal.completed ? 'Выполнено' : `Осталось: ${goal.timeLeft}`}
                                    </span>
                                    {renderClaimButton(goal, true)}
                                </div>
                            </div>

                            {/* Прогресс бар */}
                            <div className="mb-3">
                                <div className="w-full bg-white/10 rounded-full h-2">
                                    <motion.div
                                        className={`${goal.completed ? 'bg-green-400' : 'bg-gradient-to-r from-blue-400 to-purple-400'} h-2 rounded-full`}
                                        initial={{ width: 0 }}
                                        animate={{ width: `${Math.min(Math.max((goal.progress / goal.maxProgress) * 100, 0), 100)}%` }}
                                        transition={{ duration: 1.2, ease: "easeOut" }}
                                    />
                                </div>
                            </div>

                            {/* Нижняя информация */}
                            <div className="flex justify-between items-center text-xs">
                                <span className="text-white/60">{goal.progress}/{goal.maxProgress}</span>
                                <span className="text-white/80 font-medium flex items-center gap-1">
                                    <Trophy className="h-3 w-3" />
                                    {goal.reward.description}
                                </span>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>

            {/* Достижения */}
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-light text-white flex items-center gap-3">
                        <Trophy className="h-6 w-6" />
                        Достижения
                    </h2>
                    <Badge className="bg-white/10 text-white border-white/20 px-4 py-2">
                        {statistics.completedAchievements}/{statistics.totalAchievements}
                    </Badge>
                </div>

                {Object.entries(achievementsByCategory).map(([category, categoryAchievements]) => (
                    <div key={category} className="space-y-4">
                        <h3 className="text-lg font-light text-white/80 border-b border-white/10 pb-2">
                            {category}
                        </h3>
                        <div className="space-y-3">
                            {(categoryAchievements as Achievement[]).map((achievement) => (
                                <motion.div
                                    key={achievement.id}
                                    className={`relative overflow-hidden bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-4 transition-all hover:bg-white/10 ${achievement.completed ? 'ring-1 ring-white/20' : ''
                                        }`}
                                    whileHover={{ scale: 1.02 }}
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
                                                className={`${achievement.completed ? 'bg-green-400' : 'bg-gradient-to-r from-blue-400 to-purple-400'} h-2 rounded-full`}
                                                initial={{ width: 0 }}
                                                animate={{ width: `${Math.min(Math.max((achievement.progress / achievement.maxProgress) * 100, 0), 100)}%` }}
                                                transition={{ duration: 1.2, ease: "easeOut" }}
                                            />
                                        </div>

                                        <div className="flex justify-between items-center text-xs">
                                            <span className="text-white/60">
                                                {Math.floor(achievement.progress)} дн. / {achievement.maxProgress} дн.
                                            </span>
                                            <span className="text-white/80 font-medium flex items-center gap-1">
                                                <Trophy className="h-3 w-3" />
                                                {achievement.reward.description}
                                            </span>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                ))}

                {/* Модальное окно для отзыва */}
                <FeedbackModal
                    isOpen={showFeedbackModal}
                    onClose={() => setShowFeedbackModal(false)}
                    username={currentUser.username}
                    onFeedbackSubmitted={() => {
                        loadUserProgress();
                        if (onUserUpdate) {
                            onUserUpdate();
                        }
                    }}
                />
            </div>
        </div>
    );
}