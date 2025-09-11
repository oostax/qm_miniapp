import { NextRequest, NextResponse } from 'next/server';

// POST /api/settings/update-display-name - обновление отображаемого имени только локально
export async function POST(request: NextRequest) {
  try {
    const { currentUsername, newDisplayName } = await request.json();

    if (!currentUsername || !newDisplayName) {
      return NextResponse.json(
        { success: false, error: 'Необходимо указать текущее имя пользователя и новое отображаемое имя' },
        { status: 400 }
      );
    }

    // Проверяем валидность отображаемого имени
    if (newDisplayName.length < 2 || newDisplayName.length > 30) {
      return NextResponse.json(
        { success: false, error: 'Отображаемое имя должно содержать от 2 до 30 символов' },
        { status: 400 }
      );
    }

    // Проверяем, что имя не содержит недопустимые символы
    const displayNameRegex = /^[a-zA-Z0-9а-яА-Я_\-\s]{2,30}$/;
    if (!displayNameRegex.test(newDisplayName)) {
      return NextResponse.json(
        { success: false, error: 'Отображаемое имя может содержать только буквы, цифры, пробелы, _ и -' },
        { status: 400 }
      );
    }

    // Сохраняем отображаемое имя локально (в реальном приложении - в базу данных)
    // Для демонстрации просто возвращаем успех
    
    return NextResponse.json({
      success: true,
      message: 'Отображаемое имя обновлено локально в приложении',
      data: {
        marzbanUsername: currentUsername,
        displayName: newDisplayName
      }
    });

  } catch (error) {
    console.error('Error in update display name endpoint:', error);
    return NextResponse.json(
      { success: false, error: 'Внутренняя ошибка сервера' },
      { status: 500 }
    );
  }
}