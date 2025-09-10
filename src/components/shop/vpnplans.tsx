'use client';

import React, { useState, useRef } from 'react';
import { useApp } from '@/lib/context';
import { motion, Variants } from 'framer-motion';
import { toast } from 'sonner';
import { useTelegramWebApp } from '@/lib/telegram';
import { 
  Check, 
  Crown, 
  ArrowRight, 
  Shield, 
  Rocket,
  Users,
  Wifi,
  Lock,
  Server,
  Smartphone
} from 'lucide-react';

import { Card } from '@/components/common/card';
import { Button } from '@/components/common/button';
import { AuthService } from '@/lib/auth';

interface Plan {
  id: string;
  name: string;
  subtitle: string;
  price: number;
  originalPrice: number;
  duration: number;
  description: string;
  icon: React.ElementType;
  gradient: string;
  borderGradient: string;
  features: string[];
  highlight: boolean;
  badge: string | null;
  discount: number;
}

interface AdditionalFeature {
  icon: React.ElementType;
  title: string;
  description: string;
}

// Импортируем планы из AuthService и преобразуем их для UI
const plans: Plan[] = AuthService.getTariffPlans().map(plan => ({
  id: plan.id,
  name: plan.name,
  subtitle: plan.popular ? "Самый популярный" : "Выгодное предложение",
  price: plan.price,
  originalPrice: plan.discount ? Math.round(plan.price / (1 - plan.discount / 100)) : plan.price,
  duration: plan.duration,
  description: `VPN подписка на ${plan.name.toLowerCase()}`,
  icon: plan.popular ? Crown : (plan.duration >= 365 ? Rocket : (plan.duration >= 180 ? Users : Wifi)),
  gradient: plan.popular ? "from-indigo-500/20 to-purple-500/20" : 
           plan.duration >= 365 ? "from-rose-500/20 to-pink-500/20" :
           plan.duration >= 180 ? "from-green-500/20 to-emerald-500/20" :
           "from-blue-500/20 to-cyan-500/20",
  borderGradient: plan.popular ? "from-indigo-400 to-purple-400" :
                  plan.duration >= 365 ? "from-rose-400 to-pink-400" :
                  plan.duration >= 180 ? "from-green-400 to-emerald-400" :
                  "from-blue-400 to-cyan-400",
  features: plan.features,
  highlight: plan.popular || false,
  badge: plan.popular ? "Популярный" : 
         plan.discount ? `Скидка ${plan.discount}%` : null,
  discount: plan.discount || 0
}));

const additionalFeatures: AdditionalFeature[] = [
  {
    icon: Shield,
    title: "Военное шифрование",
    description: "AES-256 шифрование для максимальной безопасности"
  },
  {
    icon: Server,
    title: "Глобальная сеть",
    description: "Серверы в 60+ странах для лучшего соединения"
  },
  {
    icon: Smartphone,
    title: "Все устройства",
    description: "Поддержка Windows, Mac, iOS, Android, Linux"
  },
  {
    icon: Lock,
    title: "Без логов",
    description: "Мы не храним данные о вашей активности"
  }
];

export function VpnPlans() {
  const { createPayment } = useApp();
  const { webApp } = useTelegramWebApp();
  const [_hoveredPlan, setHoveredPlan] = useState<string | null>(null);
  const [loading, setLoading] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const handlePurchase = async (plan: Plan) => {
    setLoading(plan.id);
    
    try {
      // Создаем платеж через Tribute используя ID плана
      const paymentUrl = await createPayment(plan.id);
      
      if (paymentUrl) {
        // Открываем ссылку на оплату в Telegram WebApp
        if (webApp) {
          webApp.openLink(paymentUrl);
        } else {
          // Fallback для обычного браузера
          window.open(paymentUrl, '_blank');
        }
        
        toast.success('Перенаправляем на страницу оплаты...');
      } else {
        toast.error('Не удалось создать платеж');
      }
    } catch (error) {
      console.error('Purchase error:', error);
      toast.error('Произошла ошибка при создании платежа');
    } finally {
      setLoading(null);
    }
  };

  // Анимационные варианты
  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 },
    },
  };

  return (
    <div className="py-12">
      <div className="text-center mb-12">
        <motion.h2 
          className="text-3xl md:text-4xl font-bold mb-4"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-300 via-purple-300 to-rose-300">
            Выберите свой план
          </span>
        </motion.h2>
        
        <motion.p 
          className="text-xl text-white/70 max-w-2xl mx-auto"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          Все планы включают безлимитный трафик и полный доступ ко всем функциям
        </motion.p>
      </div>

      {/* Планы */}
      <motion.div
        ref={containerRef}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {plans.map((plan, _index) => (
          <motion.div key={plan.id} variants={itemVariants}>
            <Card 
              highlight={plan.highlight}
              gradient={plan.gradient}
              borderGradient={plan.borderGradient}
              badge={plan.badge || null}
              onClick={() => handlePurchase(plan)}
              className="cursor-pointer"
            >
              <div className="flex flex-col h-full">
                {/* Icon */}
                <motion.div
                  className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${plan.gradient} border border-white/20 flex items-center justify-center mb-6`}
                  whileHover={{ scale: 1.1, rotateY: 180 }}
                  transition={{ duration: 0.6 }}
                >
                  <plan.icon className="w-8 h-8 text-white" />
                </motion.div>

                {/* Plan Info */}
                <h3 className="text-2xl font-bold text-white mb-2">{plan.name}</h3>
                <p className="text-white/60 text-sm mb-4">{plan.subtitle}</p>

                {/* Price */}
                <div className="mb-8">
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-bold text-white">
                      {plan.price} ₽
                    </span>
                    <span className="text-white/60">
                      /{plan.duration >= 365 ? 'год' : 
                        plan.duration >= 180 ? '6 мес' :
                        plan.duration >= 90 ? '3 мес' : 'мес'}
                    </span>
                  </div>
                  {plan.discount > 0 && (
                    <div className="flex items-center gap-2 mt-1">
                      <p className="text-white/50 text-xs line-through">
                        {plan.originalPrice} ₽
                      </p>
                      <span className="text-green-400 text-xs font-medium">
                        Скидка {plan.discount}%
                      </span>
                    </div>
                  )}
                  {plan.duration > 30 && (
                    <p className="text-white/60 text-xs mt-1">
                      {Math.round(plan.price / (plan.duration / 30))} ₽/месяц
                    </p>
                  )}
                </div>

                {/* Features */}
                <div className="mb-8 flex-1">
                  <span className="sr-only">{plan.name} план включает:</span>
                  {plan.features.map((feature, featureIndex) => (
                    <motion.div
                      key={featureIndex}
                      className="flex items-center gap-3 py-1.5"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: featureIndex * 0.1 }}
                    >
                      <div 
                        className="w-5 h-5 rounded-full bg-green-500/20 border border-green-400/30 flex items-center justify-center flex-shrink-0"
                        aria-hidden="true"
                      >
                        <Check className="w-3 h-3 text-green-400" />
                      </div>
                      <span className="text-white/80 text-sm">{feature}</span>
                    </motion.div>
                  ))}
                </div>

                {/* CTA Button */}
                <Button
                  variant={plan.highlight ? "primary" : "secondary"}
                  className="w-full"
                  icon={ArrowRight}
                  onClick={() => handlePurchase(plan)}
                  disabled={loading === plan.id}
                >
                  {loading === plan.id ? 'Обработка...' : 'Выбрать план'}
                </Button>
              </div>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      {/* Дополнительные функции */}
      <motion.div
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {additionalFeatures.map((feature, index) => (
          <motion.div
            key={index}
            variants={itemVariants}
            className="text-center"
          >
            <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-4">
              <feature.icon className="w-6 h-6 text-indigo-400" />
            </div>
            <h3 className="font-semibold text-white mb-2">{feature.title}</h3>
            <p className="text-sm text-white/60">{feature.description}</p>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}