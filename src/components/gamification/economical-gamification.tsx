// Полная функциональная система геймификации с реальными наградами
'use client';


import { useState, useEffect } from 'react';
import { FeedbackModal } from './feedback-modal';
import { AchievementNotification } from './achievement-notification';
import { AchievementsDashboard } from './achievements-dashboard';
import { ACHIEVEMENT_CATEGORIES } from '../../lib/achievements-system';
import { useAchievements } from '../../hooks/useAchievements';
import { GamificationProps } from '../../types/gamification';
import { useApp } from '../../lib/context';

export function EconomicalGamification({ currentUser, onUserUpdate }: GamificationProps) {
    const { refreshUserData } = useApp();
    const [showFeedbackModal, setShowFeedbackModal] = useState(false);
    const [achievementNotification, setAchievementNotification] = useState<{
        achievement: any | null;
        visible: boolean;
    }>({ achievement: null, visible: false });

    // Используем новый хук для достижений с реальными данными
    const {
        achievements,
        categories,
        loading,
        refreshAchievements,
        claimReward: claimAchievementReward
    } = useAchievements(currentUser?.username);



    // Обработчик событий для уведомлений о достижениях
    useEffect(() => {
        const handleAchievementCompleted = (event: CustomEvent) => {
            const { achievement } = event.detail;
            setAchievementNotification({
                achievement,
                visible: true
            });
        };

        window.addEventListener('achievementCompleted', handleAchievementCompleted as EventListener);

        return () => {
            window.removeEventListener('achievementCompleted', handleAchievementCompleted as EventListener);
        };
    }, []);



    if (loading) {
        return (
            <div className="flex justify-center items-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Объединенный блок достижений с реальными данными */}
            <AchievementsDashboard
                achievements={achievements || []}
                categories={categories || ACHIEVEMENT_CATEGORIES}
                loading={loading}
                username={currentUser?.username}
                onClaimReward={async (achievementId: string) => {
                    if (claimAchievementReward) {
                        const result = await claimAchievementReward(achievementId);
                        if (result.success) {
                            // Обновляем данные пользователя для отображения новой даты подписки
                            await refreshUserData();
                        }
                        return result.success;
                    }
                    return false;
                }}
            />

            {/* Модальное окно для отзыва */}
            <FeedbackModal
                isOpen={showFeedbackModal}
                onClose={() => setShowFeedbackModal(false)}
                username={currentUser.username}
                onFeedbackSubmitted={() => {
                    refreshAchievements();
                    // Не вызываем onUserUpdate для избежания перезагрузки
                }}
            />

            {/* Уведомление о получении достижения */}
            {achievementNotification.achievement && (
                <AchievementNotification
                    achievement={achievementNotification.achievement}
                    isVisible={achievementNotification.visible}
                    onClose={() => setAchievementNotification({ achievement: null, visible: false })}
                    onClaim={async () => {
                        if (achievementNotification.achievement) {
                            const success = await claimAchievementReward(achievementNotification.achievement.id);
                            if (success) {
                                setAchievementNotification({ achievement: null, visible: false });
                                // Не вызываем onUserUpdate для избежания перезагрузки
                            }
                        }
                    }}
                />
            )}
        </div>
    );
}