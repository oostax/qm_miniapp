import { NextRequest, NextResponse } from 'next/server';
import { marzbanAPI } from '@/lib/api';

export async function POST(request: NextRequest) {
  try {
    const { username, feedback, rating } = await request.json();

    if (!username || !feedback) {
      return NextResponse.json(
        { success: false, error: 'Отсутствуют обязательные параметры' },
        { status: 400 }
      );
    }

    // Авторизуемся как админ для обновления заметок пользователя
    const adminUsername = process.env.NEXT_PUBLIC_ADMIN_USERNAME || 'admin2';
    await marzbanAPI.autoLogin(adminUsername);

    // Получаем текущие данные пользователя
    const currentUser = await marzbanAPI.getUser(username);
    if (!currentUser) {
      return NextResponse.json(
        { success: false, error: 'Пользователь не найден' },
        { status: 404 }
      );
    }

    // Проверяем, не оставлял ли пользователь уже отзыв
    if (currentUser.note && currentUser.note.includes('feedback_given')) {
      return NextResponse.json(
        { success: false, error: 'Вы уже оставляли отзыв' },
        { status: 400 }
      );
    }

    // Обновляем заметку пользователя с информацией об отзыве
    const currentNote = currentUser.note || '';
    const feedbackNote = `feedback_given:${new Date().toISOString()}:rating_${rating || 5}`;
    const updatedNote = currentNote ? `${currentNote}, ${feedbackNote}` : feedbackNote;

    // Применяем обновления
    await marzbanAPI.updateUser(username, { note: updatedNote });

    // Здесь можно добавить логику для сохранения отзыва в базу данных
    // или отправки в систему аналитики

    return NextResponse.json({
      success: true,
      message: 'Отзыв успешно отправлен! Теперь вы можете получить награду за цель "Помощь в развитии"',
      feedback: {
        username,
        feedback,
        rating: rating || 5,
        submittedAt: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Error submitting feedback:', error);
    return NextResponse.json(
      { success: false, error: 'Внутренняя ошибка сервера' },
      { status: 500 }
    );
  }
}