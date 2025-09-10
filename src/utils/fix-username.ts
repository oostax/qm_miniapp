// Утилита для исправления имени пользователя в localStorage
// Используется когда имя изменилось в панели Marzban, но не обновилось в приложении

export function fixUsername(newUsername: string) {
  if (typeof window !== 'undefined') {
    console.log('Обновляем имя пользователя в localStorage:', newUsername);
    localStorage.setItem('current_username', newUsername);
    
    // Перезагружаем страницу для обновления контекста
    window.location.reload();
  }
}

// Функция для получения текущего имени из localStorage
export function getCurrentUsername(): string | null {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('current_username');
  }
  return null;
}

// Функция для проверки и исправления имени пользователя
export async function checkAndFixUsername(expectedUsername: string): Promise<boolean> {
  const currentUsername = getCurrentUsername();
  
  if (currentUsername !== expectedUsername) {
    console.log(`Обнаружено несоответствие имени: ${currentUsername} -> ${expectedUsername}`);
    fixUsername(expectedUsername);
    return true;
  }
  
  return false;
}