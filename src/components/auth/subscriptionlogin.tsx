'use client';

import { useState } from 'react';
import { useApp } from '@/lib/context';
import { Button } from '@/components/common/button';
import { Link, Loader2, ArrowRight, AlertCircle, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

export function SubscriptionLogin() {
  const [subscriptionUrl, setSubscriptionUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isValid, setIsValid] = useState(false);
  const { loginBySubscriptionUrl } = useApp();

  // Добавляем стили для переопределения автозаполнения
  const inputStyles = `
    #subscription-url {
      -webkit-text-fill-color: white !important;
      -webkit-box-shadow: 0 0 0 1000px transparent inset !important;
      box-shadow: 0 0 0 1000px transparent inset !important;
      background-color: transparent !important;
      color: white !important;
      caret-color: white !important;
    }
    
    #subscription-url:-webkit-autofill,
    #subscription-url:-webkit-autofill:hover,
    #subscription-url:-webkit-autofill:focus,
    #subscription-url:-webkit-autofill:active {
      -webkit-text-fill-color: white !important;
      -webkit-box-shadow: 0 0 0 1000px transparent inset !important;
      box-shadow: 0 0 0 1000px transparent inset !important;
      background-color: transparent !important;
      transition: background-color 5000s ease-in-out 0s !important;
    }
  `;

  const validateUrl = (url: string) => {
    if (!url.trim()) {
      setIsValid(false);
      return;
    }
    
    try {
      new URL(url);
      setIsValid(true);
    } catch {
      setIsValid(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSubscriptionUrl(value);
    validateUrl(value);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await performLogin();
  };

  const performLogin = async () => {
    if (!subscriptionUrl.trim()) {
      toast.error('Введите ссылку подписки');
      return;
    }

    if (!isValid) {
      toast.error('Неверный формат ссылки');
      return;
    }

    setIsLoading(true);
    
    try {
      const success = await loginBySubscriptionUrl(subscriptionUrl);
      if (success) {
        toast.success('Успешная авторизация!');
      }
    } catch (error) {
      console.error('Subscription login error:', error);
      toast.error('Произошла ошибка при авторизации');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Стили для переопределения автозаполнения */}
      <style jsx>{inputStyles}</style>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-3">
          <label 
            htmlFor="subscription-url" 
            className="block text-sm font-medium text-white mb-2"
          >
            Ссылка подписки
          </label>
          
          <div className="relative group">
            {/* Input container with animated border */}
            <motion.div
              className={`relative rounded-xl border-2 transition-all duration-300 overflow-hidden ${
                isFocused 
                  ? 'border-indigo-400 shadow-lg shadow-indigo-500/25' 
                  : subscriptionUrl && isValid
                  ? 'border-green-400/50'
                  : subscriptionUrl && !isValid
                  ? 'border-red-400/50'
                  : 'border-white/20 hover:border-white/30'
              }`}
              whileTap={{ scale: 0.995 }}
              style={{
                // Принудительно переопределяем стили автозаполнения
                WebkitTextFillColor: 'white',
                colorScheme: 'dark'
              }}
            >
              {/* Animated background */}
              <div className={`absolute inset-0 rounded-xl transition-all duration-300 ${
                isFocused 
                  ? 'bg-indigo-500/10' 
                  : 'bg-white/[0.05]'
              }`} />
              
              {/* Icon */}
              <div className="absolute left-4 top-1/2 transform -translate-y-1/2 z-10">
                <Link className={`w-5 h-5 transition-colors duration-300 ${
                  isFocused ? 'text-indigo-400' : 'text-white/50'
                }`} />
              </div>
              
              {/* Input */}
              <input
                id="subscription-url"
                type="text"
                placeholder="https://qmsub.ru/sub/username/token"
                value={subscriptionUrl}
                onChange={handleInputChange}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                className="relative w-full pl-12 pr-12 py-4 bg-transparent text-white placeholder-white/40 border-0 outline-none text-sm font-mono [color-scheme:dark] selection:bg-indigo-500/30 selection:text-white"
                style={{
                  backgroundColor: 'transparent',
                  color: 'white',
                  WebkitTextFillColor: 'white',
                  WebkitBoxShadow: '0 0 0 1000px transparent inset',
                  boxShadow: '0 0 0 1000px transparent inset',
                  caretColor: 'white'
                }}
                disabled={isLoading}
                required
                autoComplete="new-password"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck="false"
                data-form-type="other"
              />
              
              {/* Validation icon */}
              <AnimatePresence>
                {subscriptionUrl && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2"
                  >
                    {isValid ? (
                      <CheckCircle2 className="w-5 h-5 text-green-400" />
                    ) : (
                      <AlertCircle className="w-5 h-5 text-red-400" />
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </div>
          
          {/* Help text */}
          <motion.p 
            className="text-xs text-white/50 leading-relaxed"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            Ссылка подписки была предоставлена вам при покупке VPN или регистрации
          </motion.p>
        </div>
        
        {/* Submit button */}
        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <Button 
            variant="primary"
            className="w-full relative overflow-hidden"
            disabled={isLoading || !subscriptionUrl.trim() || !isValid}
            icon={isLoading ? undefined : ArrowRight}
            onClick={performLogin}
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                >
                  <Loader2 className="w-4 h-4" />
                </motion.div>
                Авторизация...
              </div>
            ) : (
              'Войти в личный кабинет'
            )}
            
            {/* Button shine effect */}
            {!isLoading && subscriptionUrl && isValid && (
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0"
                animate={{ x: ['-100%', '100%'] }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              />
            )}
          </Button>
        </motion.div>
      </form>

      {/* Example section */}
      <motion.div 
        className="bg-white/[0.03] rounded-xl p-4 border border-white/[0.08]"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <div className="flex items-start gap-3">
          <div className="w-2 h-2 bg-indigo-400 rounded-full mt-2 flex-shrink-0" />
          <div>
            <p className="text-sm font-medium text-white/80 mb-1">
              Пример ссылки подписки:
            </p>
            <code className="text-xs text-indigo-300 font-mono break-all">
              https://qmsub.ru/sub/user123/abc123def456
            </code>
          </div>
        </div>
      </motion.div>
    </div>
  );
}