'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Star, Send, CheckCircle, AlertCircle, Heart, Sparkles } from 'lucide-react';
import { useApp } from '../../lib/context';
import { Button } from '../../components/ui/button';

export default function ReviewsPage() {
  const { currentUser } = useApp();
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Форма отзыва
  const [reviewForm, setReviewForm] = useState({
    rating: 5,
    text: ''
  });

  // Отправка отзыва
  const handleSubmitReview = async () => {
    if (!reviewForm.text.trim()) {
      setMessage({ type: 'error', text: 'Напишите текст отзыва' });
      return;
    }

    // Используем имя пользователя или анонимное имя
    const username = currentUser?.username || `anonymous_${Date.now()}`;

    setSubmitting(true);
    setMessage(null);

    try {
      // Отправляем отзыв через API
      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: username,
          rating: reviewForm.rating,
          text: reviewForm.text
        })
      });

      const result = await response.json();

      if (result.success) {
        setReviewForm({ rating: 5, text: '' });
        setMessage({ type: 'success', text: 'Спасибо за ваш отзыв! Он поможет нам стать лучше.' });

        // Скрываем сообщение через 5 секунд
        setTimeout(() => setMessage(null), 5000);
      } else {
        setMessage({ type: 'error', text: result.error || 'Ошибка отправки отзыва' });
      }

    } catch (error) {
      console.error('Error submitting review:', error);
      setMessage({ type: 'error', text: 'Ошибка соединения с сервером' });
    } finally {
      setSubmitting(false);
    }
  };

  // Рендер звезд рейтинга
  const renderStars = (rating: number, interactive = false, onRatingChange?: (rating: number) => void) => {
    return (
      <div className="flex gap-1 justify-center">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            onClick={() => interactive && onRatingChange?.(star)}
            disabled={!interactive}
            className={`transition-all duration-200 ${interactive ? 'hover:scale-110 cursor-pointer' : 'cursor-default'}`}
          >
            <Star
              className={`h-6 w-6 ${star <= rating
                ? 'text-yellow-400 fill-yellow-400'
                : 'text-white/30'
                }`}
            />
          </button>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br">
      <div className="max-w-md mx-auto p-4 pb-32">
        {/* Заголовок */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8 pt-4"
        >
          <motion.div
            className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-white/[0.08] border border-white/[0.15] backdrop-blur-sm mb-6"
            whileHover={{ scale: 1.05, borderColor: "rgba(255, 255, 255, 0.3)" }}
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            >
              <Sparkles className="h-4 w-4 text-purple-300" />
            </motion.div>
            <span className="text-sm font-medium text-white/80">
              Ваше мнение важно
            </span>
            <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse" />
          </motion.div>

          <div className="w-16 h-16 bg-gradient-to-r from-purple-400 to-pink-500 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <MessageSquare className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2 bg-clip-text text-transparent bg-gradient-to-r from-white via-purple-200 to-pink-200">
            Оставить отзыв
          </h1>
          <p className="text-white/60 text-sm leading-relaxed">
            Поделитесь своим опытом использования QMVPN и помогите нам стать лучше
          </p>
        </motion.div>

        {/* Сообщение */}
        <AnimatePresence>
          {message && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              className={`mb-6 flex items-center gap-3 p-4 rounded-2xl text-sm ${message.type === 'success'
                ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                : 'bg-red-500/20 text-red-400 border border-red-500/30'
                }`}
            >
              {message.type === 'success' ? (
                <CheckCircle className="h-5 w-5 flex-shrink-0" />
              ) : (
                <AlertCircle className="h-5 w-5 flex-shrink-0" />
              )}
              <span className="leading-relaxed">{message.text}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Форма отзыва */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm border border-white/20 rounded-3xl p-6 mb-6"
        >
          <h3 className="text-xl font-medium text-white mb-6 text-center">Ваша оценка</h3>

          {/* Рейтинг */}
          <div className="mb-6">
            <div className="mb-4">
              {renderStars(reviewForm.rating, true, (rating) =>
                setReviewForm(prev => ({ ...prev, rating }))
              )}
            </div>
            <div className="text-center">
              <span className="text-white/60 text-sm">
                {reviewForm.rating === 5 ? 'Отлично!' :
                  reviewForm.rating === 4 ? 'Хорошо' :
                    reviewForm.rating === 3 ? 'Нормально' :
                      reviewForm.rating === 2 ? 'Плохо' : 'Ужасно'}
              </span>
              <span className="text-white/40 text-sm ml-2">({reviewForm.rating}/5)</span>
            </div>
          </div>

          {/* Текст отзыва */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-white/80 mb-3">
              Расскажите о своем опыте
            </label>
            <textarea
              value={reviewForm.text}
              onChange={(e) => setReviewForm(prev => ({ ...prev, text: e.target.value }))}
              placeholder="Что вам понравилось или не понравилось в нашем VPN сервисе?"
              rows={5}
              maxLength={500}
              className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-2xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all resize-none leading-relaxed"
            />
            <div className="text-xs text-white/50 mt-2 text-right">
              {reviewForm.text.length}/500 символов
            </div>
          </div>

          {/* Кнопка отправки */}
          <Button
            onClick={handleSubmitReview}
            disabled={submitting || !reviewForm.text.trim()}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white border-0 py-4 rounded-2xl font-medium text-base transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? (
              <div className="flex items-center gap-3 justify-center">
                <motion.div
                  className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                />
                Отправляем отзыв...
              </div>
            ) : (
              <div className="flex items-center gap-2 justify-center">
                <Send className="h-5 w-5" />
                Отправить отзыв
              </div>
            )}
          </Button>
        </motion.div>

        {/* Информационный блок */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-400/20 rounded-2xl p-6"
        >
          <div className="text-center">
            <Heart className="h-6 w-6 text-purple-400 mx-auto mb-3" />
            <div className="text-sm text-white/80 font-medium mb-2">Спасибо за ваше мнение!</div>
            <div className="text-xs text-white/60 leading-relaxed">
              Каждый отзыв помогает нам улучшать качество сервиса и делать QMVPN еще лучше для всех пользователей.
            </div>
          </div>
        </motion.div>

        {/* Дополнительная информация */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-6 text-center"
        >
          <div className="text-xs text-white/50 leading-relaxed">
            {currentUser?.username ? (
              <>
                Ваш отзыв будет сохранен и поможет другим пользователям сделать правильный выбор.
                <br />
                За отзывы вы получаете XP и достижения в системе геймификации.
              </>
            ) : (
              <>
                Вы можете оставить анонимный отзыв без регистрации.
                <br />
                Для получения XP и достижений войдите в свой аккаунт.
              </>
            )}
            <br />
            <span className="text-white/40">
              Если у вас есть технические вопросы, обратитесь в поддержку.
            </span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}