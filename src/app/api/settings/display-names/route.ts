import { NextRequest, NextResponse } from 'next/server';

// Интерфейс для локальных отображаемых имен
interface DisplayNameMapping {
  [marzbanUsername: string]: string; // marzban username -> display name
}

// GET /api/settings/display-names - получить все локальные отображаемые имена
export async function GET(_request: NextRequest) {
  try {
    // В реальном приложении это должно храниться в базе данных
    // Для демонстрации используем простое хранилище в памяти
    // В production версии замените на Redis, PostgreSQL или другую БД
    
    // Пока возвращаем пустой объект - в будущем здесь будет реальное хранилище
    const displayNames: DisplayNameMapping = {};
    
    return NextResponse.json({
      success: true,
      data: displayNames
    });
  } catch (error) {
    console.error('Error fetching display names:', error);
    return NextResponse.json(
      { success: false, error: 'Ошибка получения отображаемых имен' },
      { status: 500 }
    );
  }
}

// POST /api/settings/display-names - установить локальное отображаемое имя
export async function POST(request: NextRequest) {
  try {
    const { marzbanUsername, displayName } = await request.json();

    if (!marzbanUsername || !displayName) {
      return NextResponse.json(
        { success: false, error: 'Необходимо указать имя пользователя Marzban и отображаемое имя' },
        { status: 400 }
      );
    }

    // Валидация отображаемого имени
    if (displayName.length < 2 || displayName.length > 30) {
      return NextResponse.json(
        { success: false, error: 'Отображаемое имя должно содержать от 2 до 30 символов' },
        { status: 400 }
      );
    }

    // В реальном приложении здесь должно быть сохранение в базу данных
    // Для демонстрации просто возвращаем успех
    
    return NextResponse.json({
      success: true,
      message: 'Отображаемое имя обновлено локально',
      data: {
        marzbanUsername,
        displayName
      }
    });

  } catch (error) {
    console.error('Error updating display name:', error);
    return NextResponse.json(
      { success: false, error: 'Ошибка обновления отображаемого имени' },
      { status: 500 }
    );
  }
}