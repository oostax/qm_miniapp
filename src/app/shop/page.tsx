'use client';

import { useApp } from '@/lib/context';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Shield, Globe, Zap, Sparkles, ArrowRight, Check, Crown, Lock } from 'lucide-react';
import { motion } from 'framer-motion';
import { Card } from '@/components/common/card';
import { Button } from '@/components/common/button';
import { AuthService } from '@/lib/auth';
import { useTelegramWebApp } from '@/lib/telegram';
import { toast } from 'sonner';
import { useState } from 'react';

export default function ShopPage() {
  const { createPayment } = useApp();
  const { webApp } = useTelegramWebApp();
  const router = useRouter();
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [loading, setLoading] = useState<string | null>(null);

  // Получаем планы из AuthService
  const plans = AuthService.getTariffPlans();

  const handlePurchase = async (planId: string) => {
    console.log('[SHOP] Начинаем обработку покупки для плана:', planId);
    setLoading(planId);

    try {
      console.log('[SHOP] Вызываем createPayment...');
      const paymentUrl = await createPayment(planId);
      console.log('[SHOP] Получена ссылка на оплату:', paymentUrl);

      if (paymentUrl) {
        console.log('[SHOP] Открываем ссылку на оплату');
        if (webApp) {
          console.log('[SHOP] Используем Telegram WebApp');
          webApp.openLink(paymentUrl);
        } else {
          console.log('[SHOP] Используем обычный браузер');
          window.open(paymentUrl, '_blank');
        }

        toast.success('Перенаправляем на страницу оплаты...');
      } else {
        console.error('[SHOP] Не получена ссылка на оплату');
        toast.error('Не удалось создать платеж');
      }
    } catch (error) {
      console.error('[SHOP] Ошибка при покупке:', error);
      toast.error('Произошла ошибка при создании платежа');
    } finally {
      setLoading(null);
    }
  };

  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6 }
    },
  };

  return (
    <div className="space-y-8 pb-32">
      <motion.div
        initial="hidden"
        animate="visible"
        variants={{
          hidden: { opacity: 0 },
          visible: {
            opacity: 1,
            transition: { staggerChildren: 0.2 }
          }
        }}
      >
        {/* Заголовок */}
        <motion.div variants={fadeIn} className="text-center mb-12">
          <motion.div
            className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-white/[0.08] border border-white/[0.15] backdrop-blur-sm mb-6"
            whileHover={{ scale: 1.05, borderColor: "rgba(255, 255, 255, 0.3)" }}
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            >
              <Sparkles className="h-4 w-4 text-indigo-300" />
            </motion.div>
            <span className="text-sm font-medium text-white/80">
              Премиум VPN планы
            </span>
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
          </motion.div>

          <h1 className="text-4xl sm:text-5xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-white via-indigo-200 to-rose-200">
            Выберите подходящий план
          </h1>

          <p className="text-xl text-white/60 max-w-2xl mx-auto leading-relaxed">
            Все планы включают безлимитный трафик, высокую скорость и полную анонимность.
            Чем дольше подписка — тем больше экономия.
          </p>

          {/* Преимущества покупки */}
          <motion.div
            className="flex flex-wrap justify-center gap-6 mt-8"
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: { staggerChildren: 0.1, delayChildren: 0.3 }
              }
            }}
          >
            {[
              { icon: Shield, text: "Мгновенная активация" },
              { icon: Globe, text: "Нидерланды и США" },
              { icon: Zap, text: "Безлимитный трафик" }
            ].map((item, index) => (
              <motion.div
                key={index}
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.05] border border-white/[0.1]"
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  visible: { opacity: 1, y: 0 }
                }}
              >
                <item.icon className="w-4 h-4 text-indigo-400" />
                <span className="text-sm text-white/80">{item.text}</span>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
        {/* Выбор тарифных планов */}
        <motion.div variants={fadeIn} className="mb-12">
          <div className="bg-gradient-to-br from-white/[0.08] to-white/[0.02] backdrop-blur-xl rounded-3xl border border-white/[0.15] p-8">
            <h2 className="text-3xl font-bold text-white mb-2 text-center">
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-300 via-purple-300 to-rose-300">
                Выберите свой план
              </span>
            </h2>
            <p className="text-white/60 text-center mb-8">Чем дольше подписка — тем больше экономия</p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {plans.map((plan) => {
                const isSelected = selectedPlan === plan.id;
                const isPopular = plan.popular;

                return (
                  <motion.div
                    key={plan.id}
                    className={`relative p-6 rounded-2xl border cursor-pointer transition-all ${isSelected
                      ? 'bg-indigo-500/20 border-indigo-400/50 shadow-lg shadow-indigo-500/20'
                      : isPopular
                        ? 'bg-purple-500/10 border-purple-400/30'
                        : 'bg-white/[0.05] border-white/[0.1] hover:border-white/[0.2]'
                      }`}
                    whileHover={{ scale: 1.02, y: -4 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setSelectedPlan(plan.id)}
                  >
                    {/* Popular badge */}
                    {isPopular && (
                      <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                        <div className="flex items-center gap-1 px-3 py-1 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full text-xs font-medium text-white">
                          <Crown className="w-3 h-3" />
                          Популярный
                        </div>
                      </div>
                    )}

                    {/* Selection indicator */}
                    <div className={`absolute top-4 right-4 w-6 h-6 rounded-full border-2 flex items-center justify-center ${isSelected
                      ? 'bg-indigo-500 border-indigo-500'
                      : 'border-white/30'
                      }`}>
                      {isSelected && <Check className="w-4 h-4 text-white" />}
                    </div>

                    <div className="text-center">
                      <div className="text-xl font-bold text-white mb-1">{plan.name}</div>
                      <div className="text-3xl font-bold text-indigo-300 mb-2">{plan.price} ₽</div>
                      <div className="text-sm text-white/60 mb-2">
                        {plan.duration >= 365 ? `${Math.round(plan.price / 12)} ₽/мес` :
                          plan.duration >= 180 ? `${Math.round(plan.price / 6)} ₽/мес` :
                            plan.duration >= 90 ? `${Math.round(plan.price / 3)} ₽/мес` :
                              `${plan.price} ₽/мес`}
                      </div>

                      {plan.discount && (
                        <div className="inline-flex items-center px-2 py-1 bg-green-500/20 border border-green-400/30 rounded-full">
                          <span className="text-xs text-green-400 font-medium">
                            Скидка {plan.discount}%
                          </span>
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Selected plan details */}
            {selectedPlan && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white/[0.05] rounded-2xl p-6 mb-6"
              >
                {(() => {
                  const plan = plans.find(p => p.id === selectedPlan);
                  if (!plan) return null;

                  return (
                    <div>
                      <h3 className="text-xl font-bold text-white mb-4">
                        Выбранный план: {plan.name}
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                        <div>
                          <h4 className="font-semibold text-white mb-2">Что включено:</h4>
                          <div className="space-y-2">
                            {plan.features.map((feature, index) => (
                              <div key={index} className="flex items-center gap-2">
                                <Check className="w-4 h-4 text-green-400 flex-shrink-0" />
                                <span className="text-white/80 text-sm">{feature}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div>
                          <h4 className="font-semibold text-white mb-2">Детали:</h4>
                          <div className="space-y-2 text-sm text-white/70">
                            <div>Протокол: VLESS TCP</div>
                            <div>Серверы: Нидерланды, США</div>
                            <div>Активация: Мгновенная</div>
                            <div>Поддержка: 24/7</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </motion.div>
            )}

            {/* Purchase button */}
            <div className="text-center">
              {/* Debug info */}
              <div className="mb-4 text-sm text-white/60">
                Выбранный план: {selectedPlan || 'не выбран'}
              </div>

              <Button
                variant="primary"
                size="lg"
                icon={loading === selectedPlan ? undefined : ArrowRight}
                onClick={() => {
                  console.log('[BUTTON] Кнопка нажата, selectedPlan:', selectedPlan);
                  if (selectedPlan) {
                    handlePurchase(selectedPlan);
                  }
                }}
                disabled={!selectedPlan || loading === selectedPlan}
                className="min-w-[200px]"
              >
                {loading === selectedPlan ? (
                  <div className="flex items-center gap-2">
                    <motion.div
                      className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    />
                    Обработка...
                  </div>
                ) : selectedPlan ? (
                  'Оформить подписку'
                ) : (
                  'Выберите план'
                )}
              </Button>

              {selectedPlan && !loading && (
                <p className="text-white/60 text-sm mt-3">
                  Безопасная оплата через Telegram
                </p>
              )}
            </div>
          </div>
        </motion.div>

        {/* Дополнительные преимущества */}
        <motion.div variants={fadeIn} className="mb-12">
          <h2 className="text-2xl font-bold text-center mb-8 text-white">Что входит во все планы</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Shield,
                title: "VLESS TCP протокол",
                description: "Современный протокол для максимальной скорости и безопасности"
              },
              {
                icon: Globe,
                title: "Серверы в 2 странах",
                description: "Высокоскоростные серверы в Нидерландах и США"
              },
              {
                icon: Zap,
                title: "Все устройства",
                description: "Поддержка Windows, Mac, iOS, Android, Linux"
              },
              {
                icon: Lock,
                title: "Без логов",
                description: "Мы не храним данные о вашей активности"
              }
            ].map((feature, index) => (
              <motion.div
                key={index}
                className="text-center group"
                whileHover={{ y: -5 }}
              >
                <motion.div
                  className="w-16 h-16 rounded-2xl bg-gradient-to-br from-white/[0.08] to-white/[0.02] border border-white/10 flex items-center justify-center mx-auto mb-4 group-hover:border-indigo-400/30 transition-colors"
                  whileHover={{ scale: 1.1, rotateY: 180 }}
                  transition={{ duration: 0.6 }}
                >
                  <feature.icon className="w-8 h-8 text-indigo-400" />
                </motion.div>
                <h3 className="font-semibold text-white mb-2 group-hover:text-indigo-300 transition-colors">{feature.title}</h3>
                <p className="text-sm text-white/60 leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* FAQ секция */}
        <motion.div variants={fadeIn} className="mb-12">
          <h2 className="text-2xl font-bold text-center mb-8 text-white">Часто задаваемые вопросы</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                question: "Как быстро активируется VPN?",
                answer: "Доступ активируется мгновенно после успешной оплаты. Вы получите инструкции по настройке в Telegram."
              },
              {
                question: "Можно ли использовать на всех устройствах?",
                answer: "Да, все планы поддерживают неограниченное количество устройств: телефоны, компьютеры, планшеты."
              },
              {
                question: "Есть ли гарантия возврата средств?",
                answer: "Мы предоставляем 7-дневную гарантию возврата средств, если сервис вам не подошел."
              },
              {
                question: "Какие страны доступны?",
                answer: "У нас есть высокоскоростные серверы в Нидерландах и США с протоколом VLESS TCP."
              }
            ].map((faq, index) => (
              <Card key={index} className="p-6">
                <h3 className="font-semibold text-white mb-3">{faq.question}</h3>
                <p className="text-white/70 text-sm leading-relaxed">{faq.answer}</p>
              </Card>
            ))}
          </div>
        </motion.div>

        {/* Кнопка возврата */}
        <motion.div variants={fadeIn} className="flex justify-center">
          <Button
            variant="secondary"
            onClick={() => router.push('/')}
            icon={ArrowLeft}
            iconPosition="left"
          >
            Вернуться на главную
          </Button>
        </motion.div>
      </motion.div>
    </div>
  );
}