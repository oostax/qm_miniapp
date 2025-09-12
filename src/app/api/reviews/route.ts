import { NextRequest, NextResponse } from 'next/server';
import { sendReviewNotificationToAdmin } from '@/lib/telegram-notifications';

// GET /api/reviews - получить список отзывов
export async function GET(_request: NextRequest) {
  try {
    const { marzbanAPI } = await import('../../../lib/api');

    try {
      // Авторизуемся как админ
      const adminUsername = process.env.NEXT_PUBLIC_ADMIN_USERNAME || 'admin2';
      await marzbanAPI.autoLogin(adminUsername);

      // Получаем список всех пользователей для поиска отзывов
      const usersResponse = await marzbanAPI.getUsers(0, 100); // Получаем до 100 пользователей
      if (!usersResponse || !usersResponse.users || usersResponse.users.length === 0) {
        return NextResponse.json({
          success: true,
          data: []
        });
      }

      const users = usersResponse.users;

      // Извлекаем отзывы из заметок пользователей
      const reviews: any[] = [];

      users.forEach(user => {
        const userNote = typeof user.note === 'string' ? user.note : '';

        // Ищем отзывы в формате: review:rating:text:date
        const reviewMatches = userNote.match(/review:(\d):([^:]+):(\d{4}-\d{2}-\d{2})/g);

        if (reviewMatches) {
          reviewMatches.forEach((match, index) => {
            const parts = match.split(':');
            if (parts.length >= 4) {
              reviews.push({
                id: `${user.username}_${index}`,
                username: user.username,
                rating: parseInt(parts[1]),
                text: parts[2].replace(/\|/g, ':'), // Восстанавливаем двоеточия
                date: parts[3],
                likes: Math.floor(Math.random() * 20), // Мок данные для лайков
                isLiked: false
              });
            }
          });
        }
      });

      // Сортируем по дате (новые сначала)
      reviews.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

      return NextResponse.json({
        success: true,
        data: reviews
      });

    } catch (error) {
      console.error('Error fetching reviews:', error);
      return NextResponse.json(
        { success: false, error: 'Ошибка получения отзывов' },
        { status: 500 }
      );
    }

  } catch (error) {
    console.error('Error in reviews endpoint:', error);
    return NextResponse.json(
      { success: false, error: 'Внутренняя ошибка сервера' },
      { status: 500 }
    );
  }
}

// POST /api/reviews - добавить новый отзыв
export async function POST(request: NextRequest) {
  try {
    const { username, rating, text } = await request.json();

    if (!username || !rating || !text) {
      return NextResponse.json(
        { success: false, error: 'Все поля обязательны для заполнения' },
        { status: 400 }
      );
    }

    if (rating < 1 || rating > 5) {
      return NextResponse.json(
        { success: false, error: 'Рейтинг должен быть от 1 до 5' },
        { status: 400 }
      );
    }

    if (text.length > 500) {
      return NextResponse.json(
        { success: false, error: 'Текст отзыва не должен превышать 500 символов' },
        { status: 400 }
      );
    }

    const { marzbanAPI } = await import('../../../lib/api');

    try {
      // Авторизуемся как админ
      const adminUsername = process.env.NEXT_PUBLIC_ADMIN_USERNAME || 'admin2';
      await marzbanAPI.autoLogin(adminUsername);

      // Проверяем, анонимный ли это пользователь
      const isAnonymous = username.startsWith('anonymous_');

      if (isAnonymous) {
        // Для анонимных пользователей просто возвращаем успех
        // В реальном приложении здесь можно сохранять в отдельную базу данных
        
        const today = new Date().toISOString().split('T')[0];
        
        // Отправляем уведомление администратору об анонимном отзыве
        try {
          await sendReviewNotificationToAdmin({
            username: 'Анонимный пользователь',
            rating,
            text,
            date: today,
            isAnonymous: true
          });
        } catch (notificationError) {
          console.error('[REVIEWS] Ошибка отправки уведомления об анонимном отзыве:', notificationError);
        }
        
        return NextResponse.json({
          success: true,
          message: 'Спасибо за ваш анонимный отзыв!',
          data: {
            id: `${username}_${Date.now()}`,
            username: 'Анонимный пользователь',
            rating,
            text,
            date: today,
            likes: 0,
            isLiked: false,
            reviewCount: 1
          }
        });
      }

      // Получаем данные пользователя (только для зарегистрированных)
      const userData = await marzbanAPI.getUser(username);
      if (!userData) {
        return NextResponse.json(
          { success: false, error: 'Пользователь не найден' },
          { status: 404 }
        );
      }

      const currentNote = userData.note || '';

      // Проверяем, не оставлял ли пользователь уже отзыв сегодня
      const today = new Date().toISOString().split('T')[0];
      const todayReviewPattern = new RegExp(`review:\\d:[^:]+:${today}`);

      if (todayReviewPattern.test(currentNote)) {
        return NextResponse.json(
          { success: false, error: 'Вы уже оставляли отзыв сегодня. Попробуйте завтра.' },
          { status: 400 }
        );
      }

      // Добавляем отзыв в заметки пользователя
      const cleanText = text.replace(/:/g, '|').replace(/\n/g, ' '); // Заменяем двоеточия и переносы строк
      const reviewEntry = `review:${rating}:${cleanText}:${today}`;

      const updatedNote = currentNote
        ? `${currentNote}\n${reviewEntry}`
        : reviewEntry;

      // Обновляем заметки пользователя
      await marzbanAPI.updateUser(username, {
        note: updatedNote
      });

      // Подсчитываем количество отзывов пользователя для достижений
      const reviewCount = (currentNote.match(/review:/g) || []).length + 1;
      let achievementMessage = '';

      // Проверяем достижения за отзывы
      if (reviewCount === 1) {
        achievementMessage = ' Получено достижение "Первый отзыв"!';
      } else if (reviewCount === 5) {
        achievementMessage = ' Получено достижение "Полезный рецензент"!';
      }

      // Отправляем уведомление администратору о новом отзыве
      try {
        await sendReviewNotificationToAdmin({
          username,
          rating,
          text,
          date: today,
          isAnonymous: false
        });
      } catch (notificationError) {
        console.error('[REVIEWS] Ошибка отправки уведомления о отзыве:', notificationError);
        // Не прерываем выполнение, если уведомление не отправилось
      }

      return NextResponse.json({
        success: true,
        message: `Спасибо за ваш отзыв!${achievementMessage}`,
        data: {
          id: `${username}_${Date.now()}`,
          username,
          rating,
          text,
          date: today,
          likes: 0,
          isLiked: false,
          reviewCount
        }
      });

    } catch (error) {
      console.error('Error adding review:', error);
      return NextResponse.json(
        { success: false, error: 'Ошибка добавления отзыва. Попробуйте позже.' },
        { status: 500 }
      );
    }

  } catch (error) {
    console.error('Error in add review endpoint:', error);
    return NextResponse.json(
      { success: false, error: 'Внутренняя ошибка сервера' },
      { status: 500 }
    );
  }
}