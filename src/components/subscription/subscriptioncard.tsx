'use client';

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useApp } from "@/lib/context";
import { formatBytes, formatDate } from "@/lib/utils";
import { ArrowDownToLine, Clock, RefreshCw, Share2 } from "lucide-react";
import { toast } from "sonner";

export function SubscriptionCard() {
  const { currentUser, refreshUserData } = useApp();

  if (!currentUser) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Подписка не найдена</CardTitle>
          <CardDescription>Войдите в систему, чтобы увидеть информацию о вашей подписке</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const handleCopyLink = () => {
    if (currentUser.subscription_url) {
      navigator.clipboard.writeText(currentUser.subscription_url);
      toast.success("Ссылка на подписку скопирована");
    }
  };

  const handleRefresh = async () => {
    await refreshUserData();
    toast.success("Данные обновлены");
  };

  // Определяем статус подписки
  const getStatusText = () => {
    switch (currentUser.status) {
      case "active":
        return "Активна";
      case "disabled":
        return "Отключена";
      case "limited":
        return "Лимит трафика исчерпан";
      case "expired":
        return "Истекла";
      default:
        return "Неизвестно";
    }
  };

  // Определяем цвет статуса
  const getStatusColor = () => {
    switch (currentUser.status) {
      case "active":
        return "text-green-500";
      case "disabled":
        return "text-red-500";
      case "limited":
        return "text-orange-500";
      case "expired":
        return "text-red-500";
      default:
        return "text-gray-500";
    }
  };

  // Вычисляем процент использованного трафика
  const getDataUsagePercent = () => {
    if (!currentUser.data_limit) return 0;
    return Math.min(Math.round((currentUser.data_usage / currentUser.data_limit) * 100), 100);
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle>{currentUser.username}</CardTitle>
            <CardDescription>Статус: <span className={getStatusColor()}>{getStatusText()}</span></CardDescription>
          </div>
          <Button variant="outline" size="icon" onClick={handleRefresh}>
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Информация о трафике */}
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span>Использовано трафика</span>
            {currentUser.data_limit ? (
              <span>{formatBytes(currentUser.data_usage)} / {formatBytes(currentUser.data_limit)}</span>
            ) : (
              <span>{formatBytes(currentUser.data_usage)} / ∞</span>
            )}
          </div>
          {currentUser.data_limit && (
            <div className="w-full bg-secondary h-2 rounded-full overflow-hidden">
              <div 
                className="bg-primary h-full rounded-full" 
                style={{ width: `${getDataUsagePercent()}%` }}
              />
            </div>
          )}
        </div>

        {/* Информация о сроке действия */}
        {currentUser.expire && (
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm">
              Действует до: {formatDate(new Date(currentUser.expire * 1000))}
            </span>
          </div>
        )}

        {/* Количество устройств */}
        <div className="flex items-center gap-2">
          <span className="text-sm">
            Количество подключений: {Object.keys(currentUser.proxies).length}
          </span>
        </div>
      </CardContent>
      <CardFooter className="flex gap-2">
        <Button className="w-full" onClick={handleCopyLink}>
          <Share2 className="mr-2 h-4 w-4" /> Скопировать ссылку
        </Button>
        <Button variant="outline" className="w-full" onClick={() => window.open(currentUser.subscription_url, '_blank')}>
          <ArrowDownToLine className="mr-2 h-4 w-4" /> Открыть
        </Button>
      </CardFooter>
    </Card>
  );
}