import { NextRequest, NextResponse } from 'next/server';

// POST /api/gamification/track-activity - заглушка для отслеживания активности
export async function POST(request: NextRequest) {
    try {
        // Просто возвращаем успешный ответ - активность больше не отслеживается
        // Достижения лояльности считаются по дате регистрации
        return NextResponse.json({
            success: true,
            message: 'Activity tracking disabled - loyalty achievements use registration date'
        });
    } catch (error) {
        return NextResponse.json(
            { success: false, error: 'Ошибка сервера' },
            { status: 500 }
        );
    }
}