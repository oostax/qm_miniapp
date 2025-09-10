import { NextRequest, NextResponse } from 'next/server';

// POST /api/settings/update-display-name - обновление отображаемого имени в приложении
export async function POST(request: NextRequest) {
  try {
    const { newUsername } = await request.json();

    if (!newUsername) {
      return NextResponse.json(
        { success: false, error: 'Имя пользователя обязательно для заполнения' },
        { status: 400 }
      );
    }

    // Проверяем валидность имени
    const usernameRegex = /^[a-zA-Z0-9_-]{3,20}$/;
    if (!usernameRegex.test(newUsername)) {
      return NextResponse.json(
        { success: false, error: 'Имя пользователя должно содержать 3-20 символов (буквы, цифры, _, -)' },
        { status: 400 }
      );
    }

    const { marzbanAPI } = await import('../../../../lib/api');
    
    try {
      // Авторизуемся как админ для проверки существования пользователя
      const adminUsername = process.env.NEXT_PUBLIC_ADMIN_USERNAME || 'admin2';
      await marzbanAPI.autoLogin(adminUsername);
      
      // Проверяем, что пользователь существует в панели Marzban
      const userData = await marzbanAPI.getUser(newUsername);
      if (!userData) {
        return NextResponse.json(
          { success: false, error: `Пользователь "${newUsername}" не найден в панели Marzban` },
          { status: 404 }
        );
      }

      // Возвращаем успешный результат - мы только проверили существование
      return NextResponse.json({
        success: true,
        message: 'Имя пользователя найдено в панели Marzban',
        data: {
          username: newUsername,
          status: userData.status,
          used_traffic: userData.used_traffic || 0
        }
      });

    } catch (error) {
      console.error('Error checking username:', error);
      return NextResponse.json(
        { success: false, error: `Пользователь "${newUsername}" не найден в панели Marzban` },
        { status: 404 }
      );
    }

  } catch (error) {
    console.error('Error in update display name endpoint:', error);
    return NextResponse.json(
      { success: false, error: 'Внутренняя ошибка сервера' },
      { status: 500 }
    );
  }
}