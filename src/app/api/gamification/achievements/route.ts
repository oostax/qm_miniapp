import { NextRequest, NextResponse } from 'next/server';
import { ACHIEVEMENTS, ACHIEVEMENT_CATEGORIES, calculateTotalRewardValue } from '../../../../lib/achievements-system';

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
            const { marzbanAPI } = await import('../../../../lib/api');

            try {
                // Авторизуемся как админ
                const adminUsername = process.env.NEXT_PUBLIC_ADMIN_USERNAME || 'admin2';
                await marzbanAPI.autoLogin(adminUsername);

                // Получаем данные пользователя
                const userData = await marzbanAPI.getUser(username);
                if (!userData) {
                    return NextResponse.json(
                        { success: false, error: 'Пользователь не найден' },
                        { status: 404 }
                    );
                }

                // Вычисляем общие метрики один раз для всех достижений
                const accountAge = userData.created_at && typeof userData.created_at === 'number'
                    ? Math.floor((Date.now() - userData.created_at * 1000) / (1000 * 60 * 60 * 24))
                    : 0;

                const usedTrafficBytes = typeof userData.used_traffic === 'number' ? userData.used_traffic : 0;

                // Вычисляем реальный прогресс для каждого достижения
                const achievementsWithProgress = filteredAchievements.map(achievement => {
                    let progress = 0;
                    let completed = false;
                    let claimed = false;

                    // Вычисляем прогресс на основе типа требования
                    switch (achievement.requirements.type) {
                        case 'days_active':
                            // Дни активности - используем предварительно вычисленный возраст аккаунта
                            progress = Math.min(accountAge, achievement.requirements.value);
                            break;

                        case 'traffic_gb':
                            // Трафик в ГБ
                            const usedTrafficGB = usedTrafficBytes / (1024 * 1024 * 1024);
                            progress = Math.min(usedTrafficGB, achievement.requirements.value);
                            break;

                        case 'consecutive_days':
                            // Последовательные дни - используем возраст аккаунта как упрощение
                            progress = Math.min(accountAge, achievement.requirements.value);
                            break;

                        case 'feedback_count':
                            // Количество отзывов - проверяем в заметках пользователя
                            const userNote = typeof userData.note === 'string' ? userData.note : '';
                            const feedbackCount = userNote.split('feedback:').length - 1;
                            progress = Math.min(feedbackCount, achievement.requirements.value);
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

                    // Проверяем, получена ли уже награда (в заметках пользователя)
                    const userNoteForClaimed = typeof userData.note === 'string' ? userData.note : '';
                    claimed = userNoteForClaimed.includes(`claimed_${achievement.id}`);

                    return {
                        ...achievement,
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