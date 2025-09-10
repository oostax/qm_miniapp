import { User } from '@/lib/api';
import { Progress } from "@/components/ui/progress";
import { useState, useEffect } from 'react';

// Функция для форматирования байтов в читаемый формат
function formatBytes(bytes: number, decimals: number = 2): string {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];

  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

interface BandwidthUsageProps {
  user: User;
  className?: string;
}

export function BandwidthUsage({ user, className = '' }: BandwidthUsageProps) {
  const [percentage, setPercentage] = useState<number>(0);
  
  useEffect(() => {
    // Рассчитываем процент использованного трафика
    if (user.data_limit) {
      const used = ((user.data_usage || 0) / user.data_limit) * 100;
      setPercentage(Math.min(used, 100));
    } else {
      setPercentage(0); // Если нет лимита, показываем 0%
    }
  }, [user.data_limit, user.data_usage]);
  
  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex justify-between text-sm">
        <span className="text-muted-foreground">Использовано трафика</span>
        <span className="font-medium">
          {user.data_limit ? (
            `${formatBytes(user.data_usage || 0)} из ${formatBytes(user.data_limit)}`
          ) : (
            `${formatBytes(user.data_usage || 0)} / безлимитно`
          )}
        </span>
      </div>
      
      <Progress value={percentage} className="h-2" />
      
      <div className="text-xs text-right text-muted-foreground">
        {user.data_limit ? (
          `Осталось: ${formatBytes(Math.max(0, user.data_limit - (user.data_usage || 0)))}`
        ) : (
          'Безлимитный тариф'
        )}
      </div>
    </div>
  );
} 