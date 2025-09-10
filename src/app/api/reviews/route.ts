import { NextRequest, NextResponse } from 'next/server';

// GET /api/reviews - получить список отзывов
export async function GET(request: NextRequest) {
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

    const { marzbanAPI } = await import('../../../lib/api');
    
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

      // Добавляем отзыв в заметки пользователя
      const currentNote = userData.note || '';
      const currentDate = new Date().toISOString().split('T')[0];
      const cleanText = text.replace(/:/g, '|'); // Заменяем двоеточия чтобы не сломать формат
      const reviewEntry = `review:${rating}:${cleanText}:${currentDate}`;
      
      const updatedNote = currentNote 
        ? `${currentNote}\n${reviewEntry}`
        : reviewEntry;

      // Обновляем заметки пользователя
      await marzbanAPI.updateUser(username, {
        note: updatedNote
      });

      return NextResponse.json({
        success: true,
        message: 'Отзыв успешно добавлен',
        data: {
          id: `${username}_${Date.now()}`,
          username,
          rating,
          text,
          date: currentDate,
          likes: 0,
          isLiked: false
        }
      });

    } catch (error) {
      console.error('Error adding review:', error);
      return NextResponse.json(
        { success: false, error: 'Ошибка добавления отзыва' },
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