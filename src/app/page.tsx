'use client';

import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/context';
import { Shield, Globe, Zap, Lock, Clock, Users, ArrowRight, Check, Star, Quote, Sparkles, Crown } from 'lucide-react';
// import { UserDetails } from '@/components/user/userdetails';
// import { UserAchievements } from '@/components/gamification/userachievements';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { motion, AnimatePresence, Variants } from 'framer-motion';
import { useState, useEffect, useRef } from 'react';
import { useTelegramWebApp } from '@/lib/telegram';
import { Card } from '@/components/common/card';
import { Button } from '@/components/common/button';
// import { TextShimmer } from '@/components/common/textshimmer';
// import { Particles } from '@/components/common/particles';

// Компонент для анимированного текста
interface AnimatedTextCycleProps {
  words: string[];
  interval?: number;
  className?: string;
}

const AnimatedTextCycle = ({
  words,
  interval = 5000,
  className = "",
}: AnimatedTextCycleProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [width, setWidth] = useState("auto");
  const measureRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (measureRef.current) {
      const elements = measureRef.current.children;
      if (elements.length > currentIndex) {
        const newWidth = elements[currentIndex].getBoundingClientRect().width;
        setWidth(`${newWidth}px`);
      }
    }
  }, [currentIndex]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % words.length);
    }, interval);

    return () => clearInterval(timer);
  }, [interval, words.length]);

  const containerVariants: Variants = {
    hidden: {
      y: -20,
      opacity: 0,
      filter: "blur(8px)"
    },
    visible: {
      y: 0,
      opacity: 1,
      filter: "blur(0px)",
      transition: {
        duration: 0.4,
        ease: "easeOut"
      }
    },
    exit: {
      y: 20,
      opacity: 0,
      filter: "blur(8px)",
      transition: {
        duration: 0.3,
        ease: "easeIn"
      }
    },
  };

  return (
    <>
      <div
        ref={measureRef}
        aria-hidden="true"
        style={{ position: 'absolute', top: '-9999px', left: '-9999px', visibility: 'hidden', pointerEvents: 'none' }}
      >
        {words.map((word, i) => (
          <span key={i} className={`font-bold ${className}`}>
            {word}
          </span>
        ))}
      </div>

      <motion.span
        className="relative inline-block"
        animate={{
          width,
          transition: {
            type: "spring",
            stiffness: 150,
            damping: 15,
            mass: 1.2,
          }
        }}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={currentIndex}
            className={`inline-block font-bold ${className}`}
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            style={{ whiteSpace: "nowrap" }}
          >
            {words[currentIndex]}
          </motion.span>
        </AnimatePresence>
      </motion.span>
    </>
  );
};

// Интерфейс для отзывов
interface Testimonial {
  id: number;
  name: string;
  role: string;
  company: string;
  content: string;
  rating: number;
  avatar: string;
}

export default function Home() {
  const router = useRouter();
  const { currentUser, isAuthenticated, loading } = useApp();
  const { webApp } = useTelegramWebApp();
  const [activeTestimonialIndex, setActiveTestimonialIndex] = useState(0);

  // Используем эффект для правильной настройки Telegram Mini App
  useEffect(() => {
    if (webApp) {
      webApp.ready();
      webApp.expand();
      
      // Дополнительная настройка для предотвращения сворачивания
      const handleScroll = () => {
        if (!webApp.isExpanded) {
          webApp.expand();
        }
      };
      
      // Добавляем обработчик скролла
      window.addEventListener('scroll', handleScroll, { passive: true });
      
      return () => {
        window.removeEventListener('scroll', handleScroll);
      };
    }
  }, [webApp]);

  // Автоматическое перенаправление авторизованных пользователей
  useEffect(() => {
    if (!loading && isAuthenticated && currentUser) {
      // Если пользователь авторизован, перенаправляем в личный кабинет
      router.push('/account');
    }
  }, [loading, isAuthenticated, currentUser, router]);

  // Анимационные варианты
  const fadeIn: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6 }
    },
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

  const itemFadeIn: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 },
    },
  };

  // Отзывы пользователей
  const testimonials: Testimonial[] = [
    {
      id: 1,
      name: "Алексей Петров",
      role: "IT-специалист",
      company: "TechCorp",
      content: "Отличный VPN! Скорость подключения впечатляет, а безопасность на высшем уровне. Использую уже полгода - никаких проблем.",
      rating: 5,
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face",
    },
    {
      id: 2,
      name: "Мария Сидорова",
      role: "Дизайнер",
      company: "Creative Studio",
      content: "Простой интерфейс и надежная защита. Особенно нравится возможность выбора серверов в разных странах. Рекомендую!",
      rating: 5,
      avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face",
    },
    {
      id: 3,
      name: "Дмитрий Козлов",
      role: "Предприниматель",
      company: "StartupLab",
      content: "Использую для работы с международными клиентами. Стабильное соединение и отличная поддержка. Очень доволен сервисом.",
      rating: 5,
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face",
    },
  ];

  // Автоматическое переключение отзывов
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveTestimonialIndex((prev) => (prev + 1) % testimonials.length);
    }, 6000);

    return () => clearInterval(interval);
  }, [testimonials.length]);

  // Показываем экран загрузки только во время проверки авторизации
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="relative mb-6">
            <div className="w-12 h-12 border-2 border-gray-800 border-t-white rounded-full animate-spin"></div>
            <Shield className="absolute inset-0 m-auto h-5 w-5 text-white" />
          </div>
          <p className="text-lg font-light text-gray-300">
            Проверка авторизации...
          </p>
        </div>
      </div>
    );
  }

  // Основной контент страницы
  return (
    <div className="space-y-6 pb-32">
      <div>
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="space-y-16"
        >
          {/* Герой-секция */}
          <motion.div variants={itemFadeIn} className="text-center py-12">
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
                NewMeta Studio
              </span>
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            </motion.div>

            <motion.h1
              className="text-4xl sm:text-6xl md:text-7xl font-bold mb-8 tracking-tight"
              variants={fadeIn}
            >
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-white to-white/80">
                QM VPN для
              </span>
              <br />
              <span className="bg-clip-text bg-gradient-to-r from-indigo-300 via-purple-300 to-rose-300">
                <AnimatedTextCycle
                  words={["работы", "развлечений", "путешествий", "бизнеса", "учебы"]}
                  interval={3000}
                  className=""
                />
              </span>
            </motion.h1>

            <motion.p
              className="text-xl sm:text-2xl text-white/60 max-w-4xl mx-auto leading-relaxed mb-12"
              variants={fadeIn}
            >
              Защитите свои данные и получите доступ к любому контенту с помощью нашего быстрого и надежного VPN-сервиса
            </motion.p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
              <Button
                size="lg"
                variant="primary"
                onClick={() => router.push('/login')}
                icon={ArrowRight}
              >
                Войти или купить VPN
              </Button>
              <Button
                size="lg"
                variant="secondary"
                onClick={() => router.push('/help')}
              >
                Узнать больше
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-4 text-center max-w-md mx-auto">
              <motion.div
                whileHover={{ y: -5 }}
                className="bg-white/[0.05] backdrop-blur-sm border border-white/10 rounded-xl p-4"
              >
                <div className="text-2xl font-bold text-indigo-400">2</div>
                <div className="text-sm text-white/60">Страны</div>
              </motion.div>
              <motion.div
                whileHover={{ y: -5 }}
                className="bg-white/[0.05] backdrop-blur-sm border border-white/10 rounded-xl p-4"
              >
                <div className="text-2xl font-bold text-indigo-400">VLESS</div>
                <div className="text-sm text-white/60">Протокол</div>
              </motion.div>
              <motion.div
                whileHover={{ y: -5 }}
                className="bg-white/[0.05] backdrop-blur-sm border border-white/10 rounded-xl p-4"
              >
                <div className="text-2xl font-bold text-indigo-400">24/7</div>
                <div className="text-sm text-white/60">Поддержка</div>
              </motion.div>
            </div>
          </motion.div>

          {/* Секция преимуществ */}
          <motion.div variants={itemFadeIn}>
            <h2 className="text-2xl font-bold text-center mb-10">Наши преимущества</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                {
                  icon: Zap,
                  title: "Высокая скорость",
                  description: "Наши серверы обеспечивают высокую скорость соединения для комфортного использования интернета"
                },
                {
                  icon: Lock,
                  title: "Безопасность",
                  description: "Мы используем современные протоколы шифрования для защиты ваших данных"
                },
                {
                  icon: Globe,
                  title: "Серверы по всему миру",
                  description: "Доступ к серверам в разных странах для обхода географических ограничений"
                },
                {
                  icon: Clock,
                  title: "Круглосуточная поддержка",
                  description: "Наша команда поддержки готова помочь вам в любое время суток"
                }
              ].map((feature, index) => (
                <Card key={index} className="overflow-hidden">
                  <div className="flex flex-col items-center text-center space-y-4">
                    <motion.div
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      transition={{ type: "spring", stiffness: 400, damping: 10 }}
                      className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-white/20 flex items-center justify-center"
                    >
                      <feature.icon className="h-8 w-8 text-indigo-300" />
                    </motion.div>
                    <h3 className="text-xl font-medium text-white">{feature.title}</h3>
                    <p className="text-sm text-white/60">
                      {feature.description}
                    </p>
                  </div>
                </Card>
              ))}
            </div>
          </motion.div>

          {/* Секция ценности */}
          <motion.div variants={itemFadeIn} className="py-6">
            <h2 className="text-3xl font-bold text-center mb-12">
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-300 via-purple-300 to-rose-300">
                Почему выбирают QMVPN
              </span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
              {[
                {
                  icon: Shield,
                  title: "VLESS TCP протокол",
                  description: "Современный протокол обеспечивает максимальную скорость и безопасность",
                  stats: "VLESS TCP",
                  gradient: "from-blue-500/20 to-cyan-500/20"
                },
                {
                  icon: Globe,
                  title: "Надежные серверы",
                  description: "Высокоскоростные серверы в Нидерландах и США",
                  stats: "2 страны",
                  gradient: "from-green-500/20 to-emerald-500/20"
                },
                {
                  icon: Zap,
                  title: "Максимальная скорость",
                  description: "Оптимизированные серверы для потокового видео и игр",
                  stats: "До 1 Гбит/с",
                  gradient: "from-purple-500/20 to-pink-500/20"
                }
              ].map((item, index) => (
                <motion.div
                  key={index}
                  whileHover={{ y: -10, scale: 1.02 }}
                  className="relative group"
                >
                  <div className={`absolute inset-0 bg-gradient-to-br ${item.gradient} rounded-2xl blur-xl opacity-50 group-hover:opacity-70 transition-opacity`} />
                  <Card className="relative bg-white/[0.08] backdrop-blur-xl border-white/[0.15]">
                    <div className="text-center">
                      <motion.div
                        className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${item.gradient} border border-white/20 flex items-center justify-center mx-auto mb-6`}
                        whileHover={{ rotateY: 180 }}
                        transition={{ duration: 0.6 }}
                      >
                        <item.icon className="w-10 h-10 text-white" />
                      </motion.div>
                      <h3 className="text-2xl font-bold text-white mb-3">{item.title}</h3>
                      <p className="text-white/70 mb-4 leading-relaxed">{item.description}</p>
                      <div className="inline-flex items-center px-3 py-1 rounded-full bg-white/10 border border-white/20">
                        <span className="text-sm font-medium text-indigo-300">{item.stats}</span>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>

            {/* Краткий обзор тарифов */}
            <div className="text-center">
              <motion.div
                className="inline-flex items-center gap-4 bg-white/[0.08] backdrop-blur-xl rounded-2xl border border-white/[0.15] p-6 mb-8"
                whileHover={{ scale: 1.02 }}
              >
                <div className="text-left">
                  <h3 className="text-xl font-bold text-white mb-2">Тарифы от 125 ₽/месяц</h3>
                  <p className="text-white/60 text-sm">Все планы включают безлимитный трафик и полный доступ</p>
                </div>
                <Button
                  variant="primary"
                  icon={ArrowRight}
                  onClick={() => router.push('/shop')}
                >
                  Выбрать план
                </Button>
              </motion.div>
            </div>
          </motion.div>

          {/* Секция отзывов */}
          <motion.div variants={itemFadeIn} className="py-6">
            <h2 className="text-2xl font-bold text-center mb-10">Отзывы пользователей</h2>

            <div className="relative h-[300px]">
              {testimonials.map((testimonial, index) => (
                <motion.div
                  key={testimonial.id}
                  className="absolute inset-0"
                  initial={{ opacity: 0, x: 100 }}
                  animate={{
                    opacity: activeTestimonialIndex === index ? 1 : 0,
                    x: activeTestimonialIndex === index ? 0 : 100,
                    scale: activeTestimonialIndex === index ? 1 : 0.9,
                  }}
                  transition={{ duration: 0.5, ease: "easeInOut" }}
                  style={{ zIndex: activeTestimonialIndex === index ? 10 : 0 }}
                >
                  <Card className="h-full">
                    <div className="flex flex-col h-full">
                      <div className="mb-4 flex gap-1">
                        {Array(testimonial.rating)
                          .fill(0)
                          .map((_, i) => (
                            <Star key={i} className="h-4 w-4 fill-yellow-500 text-yellow-500" />
                          ))}
                      </div>

                      <div className="relative mb-6 flex-1">
                        <Quote className="absolute -top-2 -left-2 h-6 w-6 text-indigo-400/20 rotate-180" />
                        <p className="relative z-10 text-md font-medium leading-relaxed text-white">&ldquo;{testimonial.content}&rdquo;</p>
                      </div>

                      <Separator className="my-4 bg-white/10" />

                      <div className="flex items-center gap-4">
                        <Avatar className="h-10 w-10 border border-white/10">
                          <AvatarImage src={testimonial.avatar} alt={testimonial.name} />
                          <AvatarFallback>{testimonial.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <h3 className="font-semibold text-white">{testimonial.name}</h3>
                          <p className="text-xs text-white/60">
                            {testimonial.role}, {testimonial.company}
                          </p>
                        </div>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>

            <div className="flex items-center justify-center gap-2 mt-4">
              {testimonials.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setActiveTestimonialIndex(index)}
                  className={`h-2 rounded-full transition-all duration-300 ${activeTestimonialIndex === index ? "w-8 bg-indigo-400" : "w-2 bg-white/30"
                    }`}
                  aria-label={`View testimonial ${index + 1}`}
                />
              ))}
            </div>
          </motion.div>

          {/* CTA секция */}
          <motion.div
            variants={itemFadeIn}
            className="py-8 text-center"
          >
            <div className="relative bg-gradient-to-br from-white/[0.08] to-white/[0.02] backdrop-blur-xl rounded-3xl border border-white/[0.15] p-8 md:p-12 overflow-hidden group max-w-4xl mx-auto">
              <motion.div
                className="absolute inset-0 bg-gradient-to-br from-indigo-500/[0.08] via-purple-500/[0.05] to-rose-500/[0.08] rounded-3xl"
                animate={{
                  backgroundPosition: ['0% 0%', '100% 100%', '0% 0%'],
                }}
                transition={{
                  duration: 15,
                  repeat: Infinity,
                  ease: "linear"
                }}
                style={{
                  backgroundSize: '300% 300%'
                }}
              />

              <div className="relative z-10">
                <h3 className="text-3xl md:text-4xl font-bold mb-6">
                  <span className="bg-gradient-to-r from-white via-indigo-200 to-rose-200 bg-clip-text text-transparent">
                    Начните использовать QMVPN прямо сейчас
                  </span>
                </h3>
                <p className="text-xl text-white/70 mb-8 leading-relaxed">
                  Выберите подходящий тарифный план и получите доступ к нашим серверам
                </p>

                <Button
                  size="lg"
                  variant="primary"
                  icon={ArrowRight}
                  onClick={() => router.push('/login')}
                >
                  Выбрать тариф
                </Button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
