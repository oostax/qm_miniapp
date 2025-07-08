'use client';

import React, { useState, useRef } from 'react';
import { useApp } from '@/lib/context';
import { motion, AnimatePresence, Variants } from 'framer-motion';
import { toast } from '@/components/ui/use-toast';
import { 
  Check, 
  Zap, 
  Crown, 
  ArrowRight, 
  Sparkles, 
  Shield, 
  Rocket,
  Users,
  Globe,
  Wifi,
  Lock,
  Server,
  Smartphone
} from 'lucide-react';
import { formatBytes } from '@/lib/utils';
import { Card } from '@/components/common/card';
import { Button } from '@/components/common/button';

interface Plan {
  name: string;
  subtitle: string;
  price: { 
    monthly: number; 
    quarterly: number; 
    semiannual: number; 
    yearly: number; 
  };
  originalPrice?: {
    monthly: number;
    quarterly: number;
    semiannual: number;
    yearly: number;
  };
  traffic: { 
    monthly: number; 
    quarterly: number; 
    semiannual: number; 
    yearly: number; 
  };
  description: string;
  icon: React.ElementType;
  gradient: string;
  borderGradient: string;
  features: string[];
  highlight: boolean;
  badge: string | null;
  discount?: {
    quarterly: number;
    semiannual: number;
    yearly: number;
  };
}

interface AdditionalFeature {
  icon: React.ElementType;
  title: string;
  description: string;
}

const plans: Plan[] = [
  {
    name: "Базовый",
    subtitle: "Для начинающих",
    price: { 
      monthly: 299, 
      quarterly: 799, 
      semiannual: 1499, 
      yearly: 2699 
    },
    originalPrice: {
      monthly: 299,
      quarterly: 897,
      semiannual: 1794,
      yearly: 3588
    },
    traffic: {
      monthly: 50 * 1024 * 1024 * 1024, // 50 GB
      quarterly: 50 * 3 * 1024 * 1024 * 1024, // 150 GB
      semiannual: 50 * 6 * 1024 * 1024 * 1024, // 300 GB
      yearly: 50 * 12 * 1024 * 1024 * 1024, // 600 GB
    },
    description: "Надежная защита для повседневного использования",
    icon: Wifi,
    gradient: "from-blue-500/20 to-cyan-500/20",
    borderGradient: "from-blue-400 to-cyan-400",
    features: [
      "1 устройство",
      "50 GB трафика в месяц",
      "Базовая скорость",
      "Техподдержка 24/7",
      "Без логов",
      "Kill Switch"
    ],
    highlight: false,
    badge: null,
    discount: {
      quarterly: 10,
      semiannual: 15,
      yearly: 25
    }
  },
  {
    name: "Стандарт",
    subtitle: "Самый популярный",
    price: { 
      monthly: 499, 
      quarterly: 1299, 
      semiannual: 2399, 
      yearly: 3999 
    },
    originalPrice: {
      monthly: 499,
      quarterly: 1497,
      semiannual: 2994,
      yearly: 5988
    },
    traffic: {
      monthly: 150 * 1024 * 1024 * 1024, // 150 GB
      quarterly: 150 * 3 * 1024 * 1024 * 1024, // 450 GB
      semiannual: 150 * 6 * 1024 * 1024 * 1024, // 900 GB
      yearly: 150 * 12 * 1024 * 1024 * 1024, // 1800 GB
    },
    description: "Оптимальное решение для большинства пользователей",
    icon: Crown,
    gradient: "from-indigo-500/20 to-purple-500/20",
    borderGradient: "from-indigo-400 to-purple-400",
    features: [
      "5 устройств",
      "150 GB трафика в месяц",
      "Максимальная скорость",
      "Приоритетная поддержка",
      "Стриминг и торренты",
      "Блокировка рекламы",
      "Двойной VPN"
    ],
    highlight: true,
    badge: "Популярный",
    discount: {
      quarterly: 13,
      semiannual: 20,
      yearly: 33
    }
  },
  {
    name: "Премиум",
    subtitle: "Для всей семьи",
    price: { 
      monthly: 799, 
      quarterly: 1999, 
      semiannual: 3599, 
      yearly: 5999 
    },
    originalPrice: {
      monthly: 799,
      quarterly: 2397,
      semiannual: 4794,
      yearly: 9588
    },
    traffic: {
      monthly: -1, // Безлимит
      quarterly: -1, // Безлимит
      semiannual: -1, // Безлимит
      yearly: -1, // Безлимит
    },
    description: "Защита для всех устройств семьи",
    icon: Users,
    gradient: "from-rose-500/20 to-pink-500/20",
    borderGradient: "from-rose-400 to-pink-400",
    features: [
      "10 устройств",
      "Безлимитный трафик",
      "Семейный контроль",
      "Персональные профили",
      "Расширенная аналитика",
      "Приоритетная поддержка",
      "Безлимитная скорость",
      "Защита от угроз"
    ],
    highlight: false,
    badge: "Семейный",
    discount: {
      quarterly: 16,
      semiannual: 25,
      yearly: 37
    }
  }
];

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
  const { isAuthenticated } = useApp();
  const [selectedPeriod, setSelectedPeriod] = useState<'monthly' | 'quarterly' | 'semiannual' | 'yearly'>('monthly');
  const [hoveredPlan, setHoveredPlan] = useState<number | null>(null);
  const [loading, setLoading] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const periods = [
    { key: 'monthly' as const, label: '1 месяц', shortLabel: '1 мес' },
    { key: 'quarterly' as const, label: '3 месяца', shortLabel: '3 мес' },
    { key: 'semiannual' as const, label: '6 месяцев', shortLabel: '6 мес' },
    { key: 'yearly' as const, label: '1 год', shortLabel: '1 год' }
  ];

  const handlePurchase = async (plan: Plan) => {
    if (!isAuthenticated) {
      toast({
        title: 'Требуется авторизация',
        description: 'Для покупки тарифного плана необходимо авторизоваться',
        variant: 'destructive',
      });
      return;
    }

    setLoading(plan.name);
    try {
      // Здесь будет вызов API для покупки тарифа
      await new Promise(resolve => setTimeout(resolve, 1000)); // Имитация запроса
      
      toast({
        title: 'Успешно!',
        description: `Вы приобрели тариф "${plan.name}" на ${
          selectedPeriod === 'monthly' ? '1 месяц' :
          selectedPeriod === 'quarterly' ? '3 месяца' :
          selectedPeriod === 'semiannual' ? '6 месяцев' : '1 год'
        }`,
      });
    } catch (_e: unknown) {
      toast({
        title: 'Ошибка',
        description: 'Не удалось приобрести тарифный план',
        variant: 'destructive',
      });
    } finally {
      setLoading(null);
    }
  };

  // Расчет скидки в процентах
  const getDiscountPercent = (plan: Plan, period: 'quarterly' | 'semiannual' | 'yearly'): number => {
    if (!plan.discount) return 0;
    return plan.discount[period];
  };

  // Расчет экономии в рублях
  const calculateSavings = (plan: Plan, period: 'quarterly' | 'semiannual' | 'yearly'): number => {
    if (!plan.originalPrice) return 0;
    return plan.originalPrice[period] - plan.price[period];
  };

  // Анимационные варианты
  const fadeInUp: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 }
    }
  };

  const staggerContainer: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const cardHover: Variants = {
    rest: { 
      scale: 1, 
      y: 0 
    },
    hover: { 
      scale: 1.03, 
      y: -5,
      transition: { 
        duration: 0.3, 
        ease: "easeOut" 
      }
    }
  };

  return (
    <div className="space-y-8">
      {/* Переключатель периодов */}
      <motion.div 
        className="flex flex-wrap items-center justify-center gap-2 bg-white/[0.08] backdrop-blur-xl rounded-2xl border border-white/[0.15] p-2 max-w-2xl mx-auto"
        variants={fadeInUp}
        initial="hidden"
        animate="visible"
      >
        {periods.map((period, index) => (
          <motion.button
            key={period.key}
            onClick={() => setSelectedPeriod(period.key)}
            className={`relative px-4 py-3 rounded-xl font-medium text-sm transition-all ${
              selectedPeriod === period.key
                ? 'bg-indigo-500 text-white shadow-lg'
                : 'text-white/70 hover:text-white hover:bg-white/[0.05]'
            }`}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <span className="hidden sm:inline">{period.label}</span>
            <span className="sm:hidden">{period.shortLabel}</span>
            {period.key !== 'monthly' && (
              <motion.div
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute -top-2 -right-2 px-1.5 py-0.5 bg-green-500 text-white text-xs rounded-full"
              >
                -{getDiscountPercent(plans[1], period.key)}%
              </motion.div>
            )}
          </motion.button>
        ))}
      </motion.div>

      {/* Карточки планов */}
      <motion.div 
        ref={containerRef}
        className="grid grid-cols-1 md:grid-cols-3 gap-6"
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
      >
        {plans.map((plan, index) => (
          <Card 
            key={plan.name}
            highlight={plan.highlight}
            gradient={plan.gradient}
            borderGradient={plan.borderGradient}
            badge={plan.badge}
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
                    {plan.price[selectedPeriod]} ₽
                  </span>
                  <span className="text-white/60">
                    /{selectedPeriod === 'monthly' ? 'мес' : 
                      selectedPeriod === 'quarterly' ? '3 мес' :
                      selectedPeriod === 'semiannual' ? '6 мес' : 'год'}
                  </span>
                </div>
                {selectedPeriod !== 'monthly' && calculateSavings(plan, selectedPeriod) > 0 && (
                  <div className="flex flex-col gap-1 mt-2">
                    <p className="text-green-500 text-sm">
                      Экономия {calculateSavings(plan, selectedPeriod)}₽
                    </p>
                    <p className="text-white/50 text-xs line-through mt-1">
                      {plan.originalPrice?.[selectedPeriod]}₽
                    </p>
                  </div>
                )}
                <div className="mt-2 text-sm text-white/60">
                  {plan.traffic[selectedPeriod] < 0 ? 'Безлимитный трафик' : `${formatBytes(plan.traffic[selectedPeriod])} трафика`}
                </div>
              </div>

              {/* Features */}
              <div className="mb-8">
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
                fullWidth
                icon={ArrowRight}
                onClick={() => handlePurchase(plan)}
                disabled={loading === plan.name}
              >
                {loading === plan.name ? 'Обработка...' : 'Выбрать план'}
              </Button>
            </div>
          </Card>
        ))}
      </motion.div>

      {/* Дополнительные функции */}
      <motion.div 
        className="mt-12"
        variants={fadeInUp}
        initial="hidden"
        animate="visible"
      >
        <h3 className="text-xl font-bold text-center mb-8 text-white">
          Что делает наш VPN особенным
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {additionalFeatures.map((feature, index) => (
            <motion.div
              key={index}
              className="p-4 bg-white/[0.08] backdrop-blur-sm rounded-lg border border-white/[0.15] text-center group hover:bg-white/[0.12] transition-all"
              variants={fadeInUp}
              whileHover={{ scale: 1.05, y: -5 }}
            >
              <motion.div
                className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mx-auto mb-3"
                whileHover={{ rotate: 10 }}
                transition={{ duration: 0.4 }}
              >
                <feature.icon className="w-5 h-5 text-primary" />
              </motion.div>
              <h4 className="font-semibold mb-2 text-white">{feature.title}</h4>
              <p className="text-white/60 text-sm">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}