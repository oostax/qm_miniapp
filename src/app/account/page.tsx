'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '../../lib/context';
import { Shield, AlertCircle, Settings, ChevronRight, Copy, ExternalLink } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { formatBytes, getDaysLeft, formatDaysLeft, getDayWord } from '../../lib/utils';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { EconomicalGamification } from '../../components/gamification/economical-gamification';

import { User } from '../../lib/api';

export default function Account() {
  const router = useRouter();
  const { isAuthenticated, currentUser, loading, userDataLoading, clearLocalData } = useApp();
  // Перенаправление неавторизованных пользователей
  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push('/login');
    }
  }, [loading, isAuthenticated, router]);

  // Если загрузка аутентификации
  if (loading) {
    return (
      <div className="min-h-screen">
        <div className="flex flex-col items-center justify-center min-h-screen p-6">
          <div className="relative">
            <div className="w-12 h-12 border-2 border-gray-800 border-t-white rounded-full animate-spin"></div>
            <Shield className="absolute inset-0 m-auto h-5 w-5 text-white" />
          </div>
          <p className="mt-6 text-lg font-light text-gray-300">
            Проверка авторизации
          </p>
        </div>
      </div>
    );
  }

  // Если загрузка данных пользователя
  if (isAuthenticated && userDataLoading) {
    return (
      <div className="min-h-screen">
        <div className="flex flex-col items-center justify-center min-h-screen p-6">
          <div className="relative">
            <div className="w-12 h-12 border-2 border-gray-800 border-t-white rounded-full animate-spin"></div>
            <Shield className="absolute inset-0 m-auto h-5 w-5 text-white" />
          </div>
          <p className="mt-6 text-lg font-light text-gray-300">
            Загрузка данных аккаунта
          </p>
        </div>
      </div>
    );
  }

  // Если не авторизован
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen">
        <div className="flex flex-col items-center justify-center min-h-screen p-6">
          <div className="w-full max-w-sm">
            <div className="text-center mb-8">
              <div className="mx-auto w-16 h-16 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center mb-6">
                <Shield className="h-8 w-8 text-white" />
              </div>
              <h1 className="text-2xl font-light text-white mb-2">Требуется авторизация</h1>
              <p className="text-gray-400 text-sm">
                Перенаправление на страницу входа...
              </p>
            </div>
            <Button
              onClick={() => {
                clearLocalData();
                router.push('/login');
              }}
              className="w-full h-12 bg-white text-black hover:bg-gray-100 font-medium rounded-xl"
            >
              Войти в аккаунт
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Если нет данных пользователя и загрузка завершена
  if (isAuthenticated && !userDataLoading && !currentUser) {
    return (
      <div className="min-h-screen">
        <div className="flex flex-col items-center justify-center min-h-screen p-6">
          <div className="w-full max-w-sm text-center">
            <AlertCircle className="mx-auto h-12 w-12 text-red-400 mb-6" />
            <h1 className="text-xl font-light text-white mb-2">Данные недоступны</h1>
            <p className="text-gray-400 text-sm mb-8">
              Не удалось загрузить информацию о пользователе
            </p>
            <div className="space-y-3">
              <Button onClick={() => window.location.reload()} variant="outline" className="w-full h-12 border-white/20 text-white hover:bg-white/5 rounded-xl">
                Обновить
              </Button>
              <Button
                onClick={() => {
                  clearLocalData();
                  router.push('/login');
                }}
                className="w-full h-12 bg-white text-black hover:bg-gray-100 rounded-xl"
              >
                Войти заново
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Основная страница аккаунта
  return <PremiumAccountPage currentUser={currentUser!} />;
}

// Премиальная страница аккаунта
function PremiumAccountPage({ currentUser }: { currentUser: User }) {
  const router = useRouter();

  // Вычисляем данные пользователя
  const usedTraffic = currentUser.used_traffic ?? currentUser.data_usage ?? 0;
  const dataLimit = currentUser.data_limit ?? 0;
  const dataUsagePercent = dataLimit > 0 ? Math.min((usedTraffic / dataLimit) * 100, 100) : 0;
  // Проверяем на бесконечную подписку
  const hasInfiniteSubscription = !currentUser.expire ||
    currentUser.expire > 2000000000 || // Unix timestamp в секундах > 2033 год
    currentUser.expire > 2000000000000; // Unix timestamp в миллисекундах > 2033 год
  const daysLeft = hasInfiniteSubscription ? null : getDaysLeft((currentUser.expire || 0) * 1000);
  const isExpired = hasInfiniteSubscription ? false : (currentUser.expire ? (currentUser.expire * 1000 < Date.now()) : false);
  const isActive = currentUser.status === 'active' && !isExpired;

  return (
    <motion.div
      className="min-h-screen text-white"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
    >
      {/* Современный header с улучшенной композицией */}
      <div className="relative overflow-hidden">
        {/* Тонкие декоративные элементы без подложки */}
        <div className="absolute inset-0">
          <motion.div
            className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-bl from-white/5 to-transparent rounded-full blur-3xl transform translate-x-20 -translate-y-20"
            animate={{
              x: [20, 40, 20],
              y: [-20, -40, -20],
              scale: [1, 1.1, 1]
            }}
            transition={{
              duration: 8,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
          <motion.div
            className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-white/3 to-transparent rounded-full blur-2xl transform -translate-x-16 translate-y-16"
            animate={{
              x: [-16, -32, -16],
              y: [16, 32, 16],
              scale: [1, 0.9, 1]
            }}
            transition={{
              duration: 6,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
        </div>

        <motion.div
          className="relative px-6 py-10"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.05 }}
        >
          {/* Верхняя строка - имя и настройки */}
          <div className="flex items-start justify-between mb-8">
            <motion.div
              className="space-y-3"
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.3, delay: 0.1 }}
            >
              <motion.h1
                className="text-4xl font-light tracking-wide bg-gradient-to-r from-white to-white/80 bg-clip-text text-transparent"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.3, delay: 0.15 }}
              >
                {currentUser.username}
              </motion.h1>
              <motion.div
                className="flex items-center space-x-3"
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.3, delay: 0.2 }}
              >
                <div className="flex items-center space-x-2 bg-white/5 backdrop-blur-sm border border-white/10 rounded-full px-3 py-1.5">
                  <motion.div
                    className={`w-2 h-2 rounded-full ${isActive ? 'bg-green-400' : 'bg-red-400'}`}
                    animate={isActive ? {
                      scale: [1, 1.2, 1],
                      opacity: [1, 0.7, 1]
                    } : {}}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  />
                  <span className="text-white/70 text-xs font-medium tracking-wide">
                    {isActive ? 'АКТИВЕН' : 'НЕАКТИВЕН'}
                  </span>
                </div>
                {currentUser.online_at && (
                  <motion.div
                    className="text-white/50 text-xs"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1 }}
                  >
                    Онлайн {new Date(currentUser.online_at).toLocaleTimeString('ru-RU', {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </motion.div>
                )}
              </motion.div>
            </motion.div>

            {/* Кнопка настроек с улучшенным дизайном */}
            <motion.div
              className="flex flex-col items-end space-y-2"
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.3, delay: 0.1 }}
            >
              <motion.div
                whileHover={{ scale: 1.05, rotate: 90 }}
                whileTap={{ scale: 0.95 }}
                transition={{ duration: 0.2 }}
              >
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-white/50 hover:text-white hover:bg-white/10 rounded-2xl w-12 h-12 backdrop-blur-sm border border-white/10 hover:border-white/20 transition-all duration-300"
                  onClick={() => router.push('/settings')}
                >
                  <Settings className="h-5 w-5" />
                </Button>
              </motion.div>
            </motion.div>
          </div>
        </motion.div>
      </div>

      <motion.div
        className="px-6 pb-24 space-y-6"
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.1 }}
      >
        {/* Основная информация о подписке */}
        <motion.div
          className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm border border-white/20 rounded-3xl p-6"
          initial={{ scale: 0.98, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.15 }}
          whileHover={{ scale: 1.01 }}
        >
          {/* Заголовок с статусом */}
          <motion.div
            className="text-center mb-6"
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.3, delay: 0.2 }}
          >
            <motion.h2
              className="text-xl font-medium text-white mb-1"
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.3, delay: 0.25 }}
            >
              {hasInfiniteSubscription ? 'Безлимитная подписка' :
                isActive ? 'Активная подписка' :
                  isExpired ? 'Подписка истекла' : 'Подписка неактивна'}
            </motion.h2>
            {!hasInfiniteSubscription && isActive && daysLeft !== null && daysLeft <= 7 && (
              <motion.p
                className="text-yellow-400 text-sm"
                initial={{ opacity: 0 }}
                animate={{
                  opacity: 1,
                  scale: [1, 1.05, 1],
                }}
                transition={{
                  opacity: { delay: 1 },
                  scale: { duration: 2, repeat: Infinity, ease: "easeInOut" }
                }}
              >
                ⚠️ Осталось {daysLeft} {getDayWord(daysLeft)}
              </motion.p>
            )}
          </motion.div>

          {/* Ключевые метрики */}
          <motion.div
            className="grid grid-cols-3 gap-3 mb-6"
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.3, delay: 0.3 }}
          >
            <motion.div
              className="text-center p-3 bg-white/5 rounded-2xl border border-white/10 flex flex-col justify-between h-20"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3, delay: 0.35 }}
              whileHover={{ scale: 1.03, y: -1 }}
            >
              <motion.div
                className="text-sm sm:text-base md:text-lg font-medium text-white flex-1 flex items-center justify-center"
                initial={{ y: 5, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.2, delay: 0.4 }}
              >
                {formatBytes(usedTraffic)}
              </motion.div>
              <div className="text-xs text-white/60 leading-tight">Трафик</div>
            </motion.div>
            <motion.div
              className="text-center p-3 bg-white/5 rounded-2xl border border-white/10 flex flex-col justify-between h-20"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3, delay: 0.4 }}
              whileHover={{ scale: 1.03, y: -1 }}
            >
              <motion.div
                className="text-xl sm:text-base md:text-lg font-medium text-white flex-1 flex items-center justify-center"
                initial={{ y: 5, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.2, delay: 0.45 }}
              >
                {dataLimit > 0 ? formatBytes(dataLimit) : '∞'}
              </motion.div>
              <div className="text-xs text-white/60 leading-tight">Лимит</div>
            </motion.div>
            <motion.div
              className="text-center p-3 bg-white/5 rounded-2xl border border-white/10 flex flex-col justify-between h-20"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3, delay: 0.45 }}
              whileHover={{ scale: 1.03, y: -1 }}
            >
              <motion.div
                className="text-xl sm:text-base md:text-lg font-medium text-white flex-1 flex items-center justify-center"
                initial={{ y: 5, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.2, delay: 0.5 }}
              >
                {formatDaysLeft(daysLeft, hasInfiniteSubscription)}
              </motion.div>
              <div className="text-xs text-white/60 leading-tight">Дней</div>
            </motion.div>
          </motion.div>

          {/* Прогресс трафика (только если есть лимит) */}
          {dataLimit > 0 && (
            <motion.div
              className="mb-6"
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.3, delay: 0.5 }}
            >
              <motion.div
                className="flex justify-between text-sm mb-2"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.5 }}
              >
                <span className="text-white/60">Использование</span>
                <motion.span
                  className={`font-medium ${dataUsagePercent > 90 ? 'text-red-400' :
                    dataUsagePercent > 70 ? 'text-yellow-400' : 'text-green-400'
                    }`}
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 1.6 }}
                >
                  {Math.round(dataUsagePercent)}%
                </motion.span>
              </motion.div>
              <div className="w-full bg-white/10 rounded-full h-2">
                <motion.div
                  className={`h-2 rounded-full ${dataUsagePercent > 90 ? 'bg-red-400' :
                    dataUsagePercent > 70 ? 'bg-yellow-400' : 'bg-green-400'
                    }`}
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(dataUsagePercent, 100)}%` }}
                  transition={{ duration: 0.8, delay: 0.6, ease: "easeOut" }}
                />
              </div>
            </motion.div>
          )}

          {/* Предупреждение о скором истечении */}
          {!hasInfiniteSubscription && daysLeft !== null && daysLeft <= 7 && daysLeft > 0 && (
            <motion.div
              className="text-center p-3 bg-yellow-400/10 border border-yellow-400/20 rounded-xl mb-4"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{
                scale: [1, 1.02, 1],
                opacity: 1,
                borderColor: ['rgba(251, 191, 36, 0.2)', 'rgba(251, 191, 36, 0.4)', 'rgba(251, 191, 36, 0.2)']
              }}
              transition={{
                scale: { duration: 2, repeat: Infinity, ease: "easeInOut" },
                opacity: { duration: 0.5, delay: 1.8 },
                borderColor: { duration: 2, repeat: Infinity, ease: "easeInOut" }
              }}
            >
              <p className="text-yellow-400 text-sm font-medium mb-2">Подписка скоро истечет</p>
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button
                  size="sm"
                  className="bg-yellow-500 hover:bg-yellow-600 text-black"
                  onClick={() => router.push('/shop')}
                >
                  Продлить
                </Button>
              </motion.div>
            </motion.div>
          )}

          {/* Ссылка подписки */}
          {currentUser.subscription_url && (
            <motion.div
              className="p-4 bg-white/5 rounded-2xl border border-white/10"
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.3, delay: 0.6 }}
              whileHover={{ scale: 1.01 }}
            >
              <div className="flex justify-between items-center mb-3">
                <span className="text-white/80 text-sm font-medium">Ссылка подписки</span>
              </div>
              <p className="text-white/50 text-xs font-mono break-all mb-3 bg-black/20 p-2 rounded-lg">
                {currentUser.subscription_url}
              </p>
              <motion.div
                className="flex gap-2"
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 2.1 }}
              >
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex-1"
                >
                  <Button
                    size="sm"
                    className="text-white hover:text-white text-xs w-full"
                    onClick={() => {
                      navigator.clipboard.writeText(currentUser.subscription_url);
                      toast.success('Скопировано');
                    }}
                  >
                    <Copy className="h-3 w-3 mr-1" />
                    Копировать
                  </Button>
                </motion.div>
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex-1"
                >
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-white/60 hover:text-white text-xs w-full"
                    onClick={() => window.open(currentUser.subscription_url, '_blank')}
                  >
                    <ExternalLink className="h-3 w-3 mr-1" />
                    Открыть
                  </Button>
                </motion.div>
              </motion.div>
            </motion.div>
          )}
        </motion.div>

        {/* Полная функциональная система геймификации */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.4 }}
        >
          <EconomicalGamification
            currentUser={currentUser}
            onUserUpdate={() => {
              // Обновляем данные пользователя после получения награды
              window.location.reload();
            }}
          />
        </motion.div>

        {/* Действия */}
        <motion.div
          className="space-y-4"
          initial={{ y: 15, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.5 }}
        >
          {!isActive && (
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Button
                className="w-full h-14 bg-white text-black hover:bg-gray-100 font-medium rounded-2xl text-base"
                onClick={() => router.push('/shop')}
              >
                {isExpired ? 'Продлить подписку' : 'Активировать аккаунт'}
                <motion.div
                  animate={{ x: [0, 4, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  <ChevronRight className="ml-2 h-5 w-5" />
                </motion.div>
              </Button>
            </motion.div>
          )}

          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Button
              variant="outline"
              className="w-full h-12 border-white/20 text-white hover:bg-white/5 font-light rounded-2xl"
              onClick={() => window.open('https://t.me/oostax', '_blank')}
            >
              Поддержка
              <ExternalLink className="ml-2 h-4 w-4" />
            </Button>
          </motion.div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}