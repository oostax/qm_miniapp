'use client';

import { useApp } from '@/lib/context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { formatBytes, formatSpeed } from '@/lib/utils';
import { ArrowDownToLine, ArrowUpFromLine, Cpu, HardDrive, RefreshCw, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function SystemStats() {
  const { systemStats, refreshSystemStats } = useApp();

  if (!systemStats) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Статистика системы</CardTitle>
          <CardDescription>Загрузка данных...</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const handleRefresh = async () => {
    await refreshSystemStats();
  };

  // Вычисляем процент использования памяти
  const memoryUsagePercent = Math.round((systemStats.mem_used / systemStats.mem_total) * 100);

  return (
    <Card className="w-full">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div>
          <CardTitle>Статистика системы</CardTitle>
          <CardDescription>Текущее состояние сервера</CardDescription>
        </div>
        <Button variant="outline" size="icon" onClick={handleRefresh}>
          <RefreshCw className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          {/* CPU Usage */}
          <div className="space-y-2">
            <div className="flex items-center">
              <Cpu className="h-4 w-4 mr-2 text-muted-foreground" />
              <span className="text-sm font-medium">Использование CPU</span>
            </div>
            <div className="w-full bg-secondary h-2 rounded-full overflow-hidden">
              <div 
                className="bg-primary h-full rounded-full" 
                style={{ width: `${systemStats.cpu_usage}%` }}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              {systemStats.cpu_usage}% ({systemStats.cpu_cores} ядер)
            </p>
          </div>

          {/* Memory Usage */}
          <div className="space-y-2">
            <div className="flex items-center">
              <HardDrive className="h-4 w-4 mr-2 text-muted-foreground" />
              <span className="text-sm font-medium">Использование памяти</span>
            </div>
            <div className="w-full bg-secondary h-2 rounded-full overflow-hidden">
              <div 
                className="bg-primary h-full rounded-full" 
                style={{ width: `${memoryUsagePercent}%` }}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              {formatBytes(systemStats.mem_used)} / {formatBytes(systemStats.mem_total)} ({memoryUsagePercent}%)
            </p>
          </div>

          {/* Users */}
          <div className="space-y-2">
            <div className="flex items-center">
              <Users className="h-4 w-4 mr-2 text-muted-foreground" />
              <span className="text-sm font-medium">Пользователи</span>
            </div>
            <p className="text-sm">
              Активных: <span className="font-medium">{systemStats.users_active}</span> из <span className="font-medium">{systemStats.total_user}</span>
            </p>
          </div>

          {/* Bandwidth */}
          <div className="space-y-2">
            <div className="flex items-center">
              <span className="text-sm font-medium">Трафик</span>
            </div>
            <div className="flex items-center gap-2">
              <ArrowDownToLine className="h-4 w-4 text-green-500" />
              <span className="text-xs">
                {formatBytes(systemStats.incoming_bandwidth)} (↓ {formatSpeed(systemStats.incoming_bandwidth_speed)})
              </span>
            </div>
            <div className="flex items-center gap-2">
              <ArrowUpFromLine className="h-4 w-4 text-blue-500" />
              <span className="text-xs">
                {formatBytes(systemStats.outgoing_bandwidth)} (↑ {formatSpeed(systemStats.outgoing_bandwidth_speed)})
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}