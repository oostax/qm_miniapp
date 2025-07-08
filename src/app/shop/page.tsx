'use client';

import { useApp } from '@/lib/context';
import { VpnPlans } from '@/components/shop/vpnplans';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Shield, Globe, Zap, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import { Card } from '@/components/common/card';
import { Button } from '@/components/common/button';

export default function ShopPage() {
  const { isAuthenticated } = useApp();
  const router = useRouter();

  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6 }
    },
  };

  return (
    <div className="space-y-8 pb-24">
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
            Выберите подходящий тарифный план
          </h1>
          
          <p className="text-xl text-white/60 max-w-2xl mx-auto leading-relaxed">
            Наши тарифные планы предоставляют высокоскоростной и безопасный доступ к VPN. 
            Выберите план, который лучше всего соответствует вашим потребностям.
          </p>
        </motion.div>        
        {/* Тарифные планы */}
        <motion.div variants={fadeIn}>
          <VpnPlans />
        </motion.div>
        
        {/* Кнопка возврата */}
        <motion.div variants={fadeIn} className="flex justify-center mt-12">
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