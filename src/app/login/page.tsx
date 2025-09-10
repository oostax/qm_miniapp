'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/context';
import { SubscriptionLogin } from '@/components/auth/subscriptionlogin';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, CreditCard, Link as LinkIcon, Loader2, Shield } from 'lucide-react';
import { AuthService } from '@/lib/auth';

export default function LoginPage() {
  const router = useRouter();
  const { isAuthenticated, createPayment } = useApp();
  const [activeTab, setActiveTab] = useState('subscription');
  const [loading, setLoading] = useState<string | null>(null);

  // Если пользователь уже авторизован, перенаправляем в личный кабинет
  useEffect(() => {
    if (isAuthenticated) {
      router.push('/account');
    }
  }, [isAuthenticated, router]);

  // Не рендерим компонент, если пользователь уже авторизован
  if (isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
        <div className="flex flex-col items-center space-y-4">
          <Shield className="h-8 w-8 animate-pulse text-indigo-500" />
          <p className="text-white">Перенаправление в личный кабинет...</p>
        </div>
      </div>
    );
  }

  const tariffPlans = AuthService.getTariffPlans();

  const handlePurchase = async (planId: string) => {
    setLoading(planId);
    try {
      const paymentUrl = await createPayment(planId);
      if (paymentUrl) {
        window.open(paymentUrl, '_blank');
      }
    } catch (error) {
      console.error('Purchase error:', error);
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl">
        {/* Кнопка назад */}
        <Button
          variant="ghost"
          onClick={() => router.push('/')}
          className="mb-6 text-white hover:bg-white/10"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          На главную
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Левая колонка - Авторизация */}
          <div>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="subscription" className="flex items-center gap-2">
                  <LinkIcon className="w-4 h-4" />
                  По подписке
                </TabsTrigger>
                <TabsTrigger value="purchase" className="flex items-center gap-2">
                  <CreditCard className="w-4 h-4" />
                  Купить VPN
                </TabsTrigger>
              </TabsList>

              <TabsContent value="subscription">
                <SubscriptionLogin />
              </TabsContent>

              <TabsContent value="purchase">
                <Card>
                  <CardHeader className="text-center">
                    <CardTitle className="text-2xl">Выберите тариф</CardTitle>
                    <CardDescription>
                      После оплаты вы автоматически получите доступ к VPN
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {tariffPlans.map((plan) => (
                      <div
                        key={plan.id}
                        className={`border rounded-lg p-4 hover:border-indigo-500 transition-colors cursor-pointer relative ${loading === plan.id ? 'opacity-50 pointer-events-none' : ''
                          }`}
                        onClick={() => handlePurchase(plan.id)}
                      >
                        {loading === plan.id && (
                          <div className="absolute inset-0 flex items-center justify-center bg-black/20 rounded-lg">
                            <Loader2 className="w-6 h-6 animate-spin text-indigo-500" />
                          </div>
                        )}
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h3 className="font-semibold text-lg">{plan.name}</h3>
                            {plan.discount && (
                              <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                                Скидка {plan.discount}%
                              </span>
                            )}
                          </div>
                          <div className="text-right">
                            <div className="text-2xl font-bold">{plan.price} ₽</div>
                            <div className="text-sm text-gray-500">
                              {plan.duration >= 365 ? 'за год' :
                                plan.duration >= 180 ? 'за 6 мес' :
                                  plan.duration >= 90 ? 'за 3 мес' : 'за месяц'}
                            </div>
                            {plan.duration > 30 && (
                              <div className="text-xs text-gray-400">
                                {Math.round(plan.price / (plan.duration / 30))} ₽/мес
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="space-y-1">
                          {plan.features.slice(0, 3).map((feature, index) => (
                            <div key={index} className="text-sm text-gray-600 flex items-center">
                              <div className="w-1.5 h-1.5 bg-green-500 rounded-full mr-2" />
                              {feature}
                            </div>
                          ))}
                          {plan.features.length > 3 && (
                            <div className="text-xs text-gray-500">
                              +{plan.features.length - 3} дополнительных функций
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Правая колонка - Информация */}
          <div className="space-y-6">
            <Card className="bg-white/5 border-white/10 text-white">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <LinkIcon className="w-5 h-5 text-indigo-400" />
                  Вход по ссылке подписки
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-gray-300">
                  Если у вас уже есть VPN подписка, используйте уникальную ссылку для входа в личный кабинет.
                </p>
                <div className="bg-white/5 rounded-lg p-3">
                  <p className="text-xs text-gray-400 mb-1">Пример ссылки:</p>
                  <code className="text-xs text-indigo-300 break-all">
                    https://qmvpn.ru/sub/username/token
                  </code>
                </div>
                <p className="text-xs text-gray-400">
                  Ссылка подписки была предоставлена вам при покупке VPN или регистрации.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-white/5 border-white/10 text-white">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-green-400" />
                  Покупка VPN
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-gray-300">
                  Новые пользователи могут приобрести VPN подписку. После оплаты вы автоматически получите доступ.
                </p>
                <div className="space-y-2">
                  <div className="flex items-center text-sm text-gray-300">
                    <div className="w-2 h-2 bg-green-400 rounded-full mr-2" />
                    Мгновенная активация после оплаты
                  </div>
                  <div className="flex items-center text-sm text-gray-300">
                    <div className="w-2 h-2 bg-green-400 rounded-full mr-2" />
                    Безопасная оплата через Tribute
                  </div>
                  <div className="flex items-center text-sm text-gray-300">
                    <div className="w-2 h-2 bg-green-400 rounded-full mr-2" />
                    Автоматическое создание аккаунта
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border-indigo-500/20 text-white">
              <CardContent className="pt-6">
                <div className="text-center">
                  <h3 className="font-semibold mb-2">Нужна помощь?</h3>
                  <p className="text-sm text-gray-300 mb-4">
                    Если у вас возникли проблемы с входом или оплатой, обратитесь в поддержку.
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => router.push('/help')}
                    className="border-white/20 text-white hover:bg-white/10"
                  >
                    Центр помощи
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}