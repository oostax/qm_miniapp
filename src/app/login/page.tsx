'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/context';
import { SubscriptionLogin } from '@/components/auth/subscriptionlogin';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/common/button';
import { ArrowLeft, Link as LinkIcon, Shield, ShoppingCart, HelpCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export default function LoginPage() {
  const router = useRouter();
  const { isAuthenticated } = useApp();

  // Если пользователь уже авторизован, перенаправляем в личный кабинет
  useEffect(() => {
    if (isAuthenticated) {
      router.push('/account');
    }
  }, [isAuthenticated, router]);

  // Не рендерим компонент, если пользователь уже авторизован
  if (isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="relative mb-6">
            <div className="w-12 h-12 border-2 border-gray-800 border-t-white rounded-full animate-spin"></div>
            <Shield className="absolute inset-0 m-auto h-5 w-5 text-white" />
          </div>
          <p className="text-lg font-light text-gray-300">
            Перенаправление в личный кабинет...
          </p>
        </div>
      </div>
    );
  }

  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6 }
    },
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
      },
    },
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 pb-32">
      <motion.div 
        className="w-full max-w-4xl"
        initial="hidden"
        animate="visible"
        variants={staggerContainer}
      >
        {/* Кнопка назад */}
        <motion.div variants={fadeIn} className="mb-8">
          <Button
            variant="secondary"
            onClick={() => router.push('/')}
            icon={ArrowLeft}
            iconPosition="left"
          >
            На главную
          </Button>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {/* Левая колонка - Форма входа */}
          <motion.div variants={fadeIn}>
            <div className="text-center mb-8">
              <motion.div
                className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-white/[0.08] border border-white/[0.15] backdrop-blur-sm mb-6"
                whileHover={{ scale: 1.05, borderColor: "rgba(255, 255, 255, 0.3)" }}
              >
                <LinkIcon className="h-4 w-4 text-indigo-300" />
                <span className="text-sm font-medium text-white/80">
                  Вход по ссылке подписки
                </span>
              </motion.div>
              
              <h1 className="text-3xl sm:text-4xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-white via-indigo-200 to-rose-200">
                Войти в личный кабинет
              </h1>
              
              <p className="text-lg text-white/60 max-w-md mx-auto">
                Введите вашу уникальную ссылку подписки для доступа к VPN
              </p>
            </div>

            <SubscriptionLogin />
          </motion.div>

          {/* Правая колонка - Информация и помощь */}
          <motion.div variants={fadeIn} className="space-y-6">
            {/* Информация о входе */}
            <Card className="bg-white/[0.08] backdrop-blur-xl border-white/[0.15]">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-white">
                  <LinkIcon className="w-5 h-5 text-indigo-400" />
                  Как войти?
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-white/70 leading-relaxed">
                  Если у вас уже есть VPN подписка, используйте уникальную ссылку для входа в личный кабинет.
                </p>
                
                <div className="bg-white/[0.05] rounded-xl p-4 border border-white/[0.1]">
                  <p className="text-xs text-white/50 mb-2">Пример ссылки:</p>
                  <code className="text-sm text-indigo-300 break-all font-mono">
                    https://qmsub.ru/sub/username/token
                  </code>
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-indigo-400 rounded-full mt-2 flex-shrink-0" />
                    <p className="text-sm text-white/70">
                      Ссылка была предоставлена при покупке VPN
                    </p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-indigo-400 rounded-full mt-2 flex-shrink-0" />
                    <p className="text-sm text-white/70">
                      Проверьте сообщения в Telegram или email
                    </p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-indigo-400 rounded-full mt-2 flex-shrink-0" />
                    <p className="text-sm text-white/70">
                      Ссылка уникальна для каждого пользователя
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Нет подписки */}
            <Card className="bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border-indigo-400/20">
              <CardContent className="pt-6">
                <div className="text-center">
                  <ShoppingCart className="w-8 h-8 text-indigo-400 mx-auto mb-4" />
                  <h3 className="font-semibold text-white mb-2">Нет подписки?</h3>
                  <p className="text-sm text-white/70 mb-6">
                    Приобретите VPN подписку и получите мгновенный доступ к защищенному интернету
                  </p>
                  <Button
                    variant="primary"
                    onClick={() => router.push('/shop')}
                    className="w-full"
                  >
                    Купить VPN
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Помощь */}
            <Card className="bg-white/[0.05] border-white/[0.1]">
              <CardContent className="pt-6">
                <div className="text-center">
                  <HelpCircle className="w-6 h-6 text-white/60 mx-auto mb-3" />
                  <h3 className="font-medium text-white mb-2">Нужна помощь?</h3>
                  <p className="text-sm text-white/60 mb-4">
                    Если у вас возникли проблемы с входом, обратитесь в поддержку
                  </p>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => router.push('/help')}
                  >
                    Центр помощи
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}