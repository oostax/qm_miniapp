import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Форматирование байтов в читаемый формат
export function formatBytes(bytes: number, decimals = 2): string {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];

  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

// Форматирование даты
export function formatDate(date: string | number): string {
  let d: Date;
  
  if (typeof date === 'string') {
    d = new Date(date);
  } else {
    // Проверяем, если timestamp в секундах (Unix timestamp)
    // Обычно timestamp в миллисекундах больше 1000000000000
    const timestamp = date > 1000000000000 ? date : date * 1000;
    d = new Date(timestamp);
  }
  
  // Проверяем валидность даты
  if (isNaN(d.getTime())) {
    return 'Неизвестная дата';
  }
  
  return d.toLocaleDateString('ru-RU', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

// Получение количества дней до истечения
export function getDaysLeft(expireTimestamp: number): number {
  // Проверяем на бесконечную подписку (timestamp больше 2033 года)
  if (!expireTimestamp || expireTimestamp > 2000000000000) { // В миллисекундах
    return 0; // Возвращаем 0 для бесконечных подписок, обработка будет выше
  }
  
  const now = Date.now();
  const daysLeft = Math.floor((expireTimestamp - now) / (24 * 60 * 60 * 1000));
  return Math.max(0, daysLeft);
}

// Получение процента использования трафика
export function getUsagePercentage(used: number, limit: number | null): number {
  if (!limit) return 0;
  return Math.min(100, (used / limit) * 100);
}

// Определение статуса пользователя по цвету
export function getStatusColor(status: string): string {
  switch (status) {
    case 'active':
      return 'text-green-400';
    case 'expired':
      return 'text-red-400';
    case 'limited':
      return 'text-yellow-400';
    case 'disabled':
      return 'text-gray-400';
    default:
      return 'text-gray-400';
  }
}

// Получение цвета редкости достижения
export function getRarityColor(rarity: string): string {
  switch (rarity) {
    case 'common':
      return 'from-gray-400 to-gray-500';
    case 'rare':
      return 'from-blue-400 to-blue-500';
    case 'epic':
      return 'from-purple-400 to-purple-500';
    case 'legendary':
      return 'from-yellow-400 to-orange-500';
    default:
      return 'from-gray-400 to-gray-500';
  }
}

// Форматирование дней с правильными окончаниями
export function formatDaysLeft(days: number | null, hasInfiniteSubscription: boolean): string {
  if (hasInfiniteSubscription) {
    return '∞';
  }
  
  if (days === null || days === 0) {
    return '0';
  }
  
  return days.toString();
}

// Получение правильного окончания для слова "день"
export function getDayWord(days: number): string {
  if (days === 1) return 'день';
  if (days >= 2 && days <= 4) return 'дня';
  return 'дней';
}

// Форматирование скорости в читаемый формат
export function formatSpeed(bytesPerSecond: number): string {
  if (bytesPerSecond === 0) return '0 B/s';

  const k = 1024;
  const sizes = ['B/s', 'KB/s', 'MB/s', 'GB/s'];
  const i = Math.floor(Math.log(bytesPerSecond) / Math.log(k));

  return parseFloat((bytesPerSecond / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}