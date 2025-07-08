import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Форматирование байтов в читаемый формат
export function formatBytes(bytes: number | undefined, decimals: number = 2): string {
  if (bytes === undefined || bytes === 0) return '0 Bytes';
  if (bytes < 0) return 'Безлимит';
  
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];
  
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

// Форматирование даты
export function formatDate(date: Date): string {
  return date.toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
}

// Форматирование скорости
export function formatSpeed(bytesPerSecond: number): string {
  return formatBytes(bytesPerSecond) + '/s';
}

// Расчет оставшихся дней до даты
export function getDaysLeft(date: string | Date): number {
  const expireDate = typeof date === 'string' ? new Date(date) : date;
  const today = new Date();
  
  // Сбрасываем время до 00:00:00 для корректного расчета дней
  today.setHours(0, 0, 0, 0);
  expireDate.setHours(0, 0, 0, 0);
  
  const diffTime = expireDate.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays > 0 ? diffDays : 0;
}
