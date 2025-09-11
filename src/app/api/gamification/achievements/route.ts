import { NextRequest, NextResponse } from 'next/server';
import { ACHIEVEMENTS, ACHIEVEMENT_CATEGORIES, calculateTotalRewardValue } from '@/lib/achievements-system';

// GET /api/gamification/achievements - получить все достижения с категориями
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const username = searchParams.get('username');
        const category = searchParams.get('category');

        // Если указана категория, фильтруем достижения
        let filteredAchievements = ACHIEVEMENTS;
        if (category) {
            filteredAchievements = ACHIEVEMENTS.filter(achievement => achievement.category === category);
        }

        // Если указан пользователь, добавляем реальный прогресс
        if (username) {
            // Получаем реальные данные пользователя
            const { marzbanAPI } = await import('@/lib/api');

            try {
                // Авторизуемся как админ
                const adminUsername = process.env.NEXT_PUBLIC_ADMIN_USERNAME || 'admin2';
                await marzbanAPI.autoLogin(adminUsername);

                // Получаем данные пользователя
                const userData = await marzbanAPI.getUser(username);
                if (!userData) {
                    console.error(`[ACHIEVEMENTS] User ${username} not found in Marzban`);
                    return NextResponse.json(
                        { success: false, error: 'Пользователь не найден' },
                        { status: 404 }
                    );
                }
                
                console.log(`[ACHIEVEMENTS] User ${username} data:`, {
                    created_at: userData.created_at,
                    used_traffic: userData.used_traffic,
                    status: userData.status,
                    note: userData.note?.substring(0, 100) + '...' // Первые 100 символов заметки
                });

                // Вычисляем возраст аккаунта (дни с момента регистрации)
                let accountAge = 0;
                if (userData.created_at) {
                    let createdDate: Date;
                    
                    if (typeof userData.created_at === 'string') {
                        createdDate = new Date(userData.created_at);
                    } else if (typeof userData.created_at === 'number') {
                        // Если timestamp в секундах, конвертируем в миллисекунды
                        createdDate = new Date(userData.created_at * 1000);
                    } else {
                        createdDate = new Date();
                    }
                    
                    if (!isNaN(createdDate.getTime())) {
                        accountAge = Math.floor((Date.now() - createdDate.getTime()) / (1000 * 60 * 60 * 24));
                    }
                }
                
                // Минимальный возраст 1 день
                accountAge = Math.max(accountAge, 1);
                
                const usedTrafficBytes = typeof userData.used_traffic === 'number' ? userData.used_traffic : 0;
                const userNote = typeof userData.note === 'string' ? userData.note : '';
                
                console.log(`[ACHIEVEMENTS] User ${username} - Account age: ${accountAge} days (created: ${userData.created_at})`);

                // Проверяем, есть ли у пользователя бесконечная подписка
                const hasInfiniteSubscription = !userData.expire || 
                    userData.expire > 2000000000 || // Unix timestamp в секундах > 2033 год
                    userData.expire > 2000000000000; // Unix timestamp в миллисекундах > 2033 год

                console.log(`[ACHIEVEMENTS] User ${username} - Infinite subscription: ${hasInfiniteSubscription}`);

                // Импортируем систему хранения достижений
                const { AchievementStorage } = await import('@/lib/achievements-storage');

                // Вычисляем реальный прогресс для каждого достижения
                const achievementsWithProgress = filteredAchievements.map(achievement => {
                    let progress = 0;
                    let completed = false;
                    let claimed = false;

                    // Вычисляем прогресс на основе типа требования
                    switch (achievement.requirements.type) {
                        case 'days_active':
                            // Для достижений лояльности - считаем дни с момента регистрации
                            if (achievement.category === 'loyalty') {
                                progress = Math.min(accountAge, achievement.requirements.value);
                                console.log(`[ACHIEVEMENTS] Loyalty ${achievement.id}: ${progress}/${achievement.requirements.value} days (account age: ${accountAge})`);
                            } else {
                                // Для других категорий используем оценку активности на основе трафика
                                const trafficGB = usedTrafficBytes / (1024 * 1024 * 1024);
                                const estimatedActiveDays = Math.min(Math.floor(trafficGB), accountAge);
                                progress = Math.min(estimatedActiveDays, achievement.requirements.value);
                                console.log(`[ACHIEVEMENTS] Activity ${achievement.id}: ${progress}/${achievement.requirements.value} days (estimated from ${trafficGB.toFixed(1)} GB)`);
                            }
                            break;

                        case 'traffic_gb':
                            // Трафик в ГБ
                            const usedTrafficGB = usedTrafficBytes / (1024 * 1024 * 1024);
                            progress = Math.min(usedTrafficGB, achievement.requirements.value);
                            break;

                        case 'consecutive_days':
                            // Последовательные дни - оценка на основе трафика (60% от активных дней)
                            const trafficGB = usedTrafficBytes / (1024 * 1024 * 1024);
                            const estimatedActiveDays = Math.min(Math.floor(trafficGB), accountAge);
                            const estimatedConsecutive = Math.floor(estimatedActiveDays * 0.6);
                            progress = Math.min(estimatedConsecutive, achievement.requirements.value);
                            break;

                        case 'feedback_count':
                            // Количество отзывов - проверяем в заметках пользователя
                            const feedbackCount = userNote.split('feedback:').length - 1;
                            progress = Math.min(feedbackCount, achievement.requirements.value);
                            break;

                        case 'night_sessions':
                            // Ночные сессии - оценка (10% от активных дней)
                            const nightSessions = Math.floor((Math.min(Math.floor(usedTrafficBytes / (1024 * 1024 * 1024)), accountAge)) * 0.1);
                            progress = Math.min(nightSessions, achievement.requirements.value);
                            break;

                        case 'continuous_hours':
                            // Непрерывные часы - оценка на основе трафика
                            const maxHours = Math.min(Math.floor((usedTrafficBytes / (1024 * 1024 * 1024)) * 0.5), 24);
                            progress = Math.min(maxHours, achievement.requirements.value);
                            break;

                        case 'daily_hours':
                            // Ежедневные часы - упрощенная оценка
                            if (achievement.requirements.condition === 'for_7_days') {
                                const avgDailyGB = (usedTrafficBytes / (1024 * 1024 * 1024)) / Math.max(accountAge, 1);
                                const daysWithHighUsage = avgDailyGB > 8 ? Math.min(accountAge, 7) : 0;
                                progress = Math.min(daysWithHighUsage, 7);
                            } else {
                                progress = 0;
                            }
                            break;

                        case 'total_xp':
                            // Общий XP - вычисляем на основе трафика и достижений
                            const trafficXP = Math.floor((usedTrafficBytes / (1024 * 1024 * 1024)) * 10); // 10 XP за ГБ
                            const claimedAchievements = (userNote.match(/claimed_/g) || []).length;
                            const achievementXP = claimedAchievements * 100; // 100 XP за достижение
                            const feedbackXP = (userNote.split('feedback:').length - 1) * 50; // 50 XP за отзыв
                            const totalXP = trafficXP + achievementXP + feedbackXP;
                            progress = Math.min(totalXP, achievement.requirements.value);
                            break;

                        case 'detailed_feedback':
                            // Подробные отзывы - считаем отзывы длиннее определенного размера
                            const detailedFeedbacks = userNote.split('feedback:').slice(1).filter(feedback => 
                                feedback.length > 50 // Считаем подробным отзыв длиннее 50 символов
                            ).length;
                            progress = Math.min(detailedFeedbacks, achievement.requirements.value);
                            break;

                        case 'support_helps':
                            // Помощь в поддержке - проверяем специальные метки
                            const supportHelps = (userNote.match(/support_help/g) || []).length;
                            progress = Math.min(supportHelps, achievement.requirements.value);
                            break;

                        case 'beta_features':
                            // Бета-функции - проверяем участие в тестировании
                            const betaFeatures = (userNote.match(/beta_test/g) || []).length;
                            progress = Math.min(betaFeatures, achievement.requirements.value);
                            break;

                        case 'perfect_month':
                            // Идеальный месяц - проверяем непрерывное использование
                            const perfectMonths = (userNote.match(/perfect_month/g) || []).length;
                            progress = Math.min(perfectMonths, achievement.requirements.value);
                            break;

                        case 'achievements_percent':
                            // Процент достижений - вычисляем на основе полученных достижений
                            const totalAchievements = ACHIEVEMENTS.length;
                            const completedAchievements = (userNote.match(/claimed_/g) || []).length;
                            const achievementPercent = totalAchievements > 0 ? (completedAchievements / totalAchievements) * 100 : 0;
                            progress = Math.min(achievementPercent, achievement.requirements.value);
                            break;



                        case 'user_number':
                            // Номер пользователя - используем дату создания как критерий "раннего пользователя"
                            // Пользователи, созданные до определенной даты, считаются "ранними"
                            const earlyUserThreshold = new Date('2024-01-01').getTime() / 1000; // 1 января 2024
                            const userCreatedAt = userData.created_at && typeof userData.created_at === 'number' ? userData.created_at : Date.now() / 1000;
                            
                            if (achievement.requirements.condition === 'less_than') {
                                // Если пользователь создан до пороговой даты, считаем его "ранним"
                                progress = userCreatedAt < earlyUserThreshold ? achievement.requirements.value : 0;
                            } else {
                                // Для других условий используем возраст аккаунта в днях
                                progress = Math.min(accountAge, achievement.requirements.value);
                            }
                            break;

                        default:
                            progress = 0;
                    }

                    completed = progress >= achievement.requirements.value;

                    // Проверяем, получена ли уже награда (используем новую систему хранения)
                    claimed = AchievementStorage.hasAchievement(userNote, achievement.id);

                    // Конвертируем награды для пользователей с бесконечной подпиской
                    let adjustedReward = { ...achievement.reward };
                    if (hasInfiniteSubscription && achievement.reward.type === 'subscription_days') {
                        adjustedReward = {
                            type: 'status_points',
                            value: achievement.reward.value * 100, // 1 день = 100 XP
                            description: `+${achievement.reward.value * 100} XP (вместо ${achievement.reward.value} дней)`
                        };
                    }

                    return {
                        ...achievement,
                        reward: adjustedReward,
                        progress,
                        completed,
                        claimed
                    };
                });

                return NextResponse.json({
                    success: true,
                    data: {
                        categories: ACHIEVEMENT_CATEGORIES,
                        achievements: achievementsWithProgress,
                        totalRewardValue: calculateTotalRewardValue(
                            achievementsWithProgress.filter(a => a.completed).map(a => a.id)
                        )
                    }
                });

            } catch (error) {
                console.error('Error fetching user data for achievements:', error);
                // Возвращаем достижения без прогресса в случае ошибки
                const achievementsWithoutProgress = filteredAchievements.map(achievement => ({
                    ...achievement,
                    progress: 0,
                    completed: false,
                    claimed: false
                }));

                return NextResponse.json({
                    success: true,
                    data: {
                        categories: ACHIEVEMENT_CATEGORIES,
                        achievements: achievementsWithoutProgress,
                        totalRewardValue: 0
                    }
                });
            }
        }

        return NextResponse.json({
            success: true,
            data: {
                categories: ACHIEVEMENT_CATEGORIES,
                achievements: filteredAchievements
            }
        });

    } catch (error) {
        console.error('Error fetching achievements:', error);
        return NextResponse.json(
            { success: false, error: 'Ошибка получения достижений' },
            { status: 500 }
        );
    }
}

// POST /api/gamification/achievements/progress - обновить прогресс достижения
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { username, achievementId, progress, action } = body;

        if (!username || !achievementId) {
            return NextResponse.json(
                { success: false, error: 'Отсутствуют обязательные параметры' },
                { status: 400 }
            );
        }

        // Находим достижение
        const achievement = ACHIEVEMENTS.find(a => a.id === achievementId);
        if (!achievement) {
            return NextResponse.json(
                { success: false, error: 'Достижение не найдено' },
                { status: 404 }
            );
        }

        // Здесь будет логика обновления прогресса в базе данных
        // Пока возвращаем успешный ответ
        console.log(`Updating progress for ${username}, achievement ${achievementId}:`, { progress, action });

        // Проверяем, выполнено ли достижение
        const isCompleted = progress >= achievement.requirements.value;

        return NextResponse.json({
            success: true,
            data: {
                achievementId,
                progress,
                completed: isCompleted,
                reward: isCompleted ? achievement.reward : null
            }
        });

    } catch (error) {
        console.error('Error updating achievement progress:', error);
        return NextResponse.json(
            { success: false, error: 'Ошибка обновления прогресса' },
            { status: 500 }
        );
    }
}