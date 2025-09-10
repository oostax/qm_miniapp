'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Star, Send, Heart, ThumbsUp, User, Calendar, CheckCircle, AlertCircle } from 'lucide-react';
import { useApp } from '../../lib/context';

import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';

interface Review {
  id: string;
  username: string;
  rating: number;
  text: string;
  date: string;
  likes: number;
  isLiked: boolean;
}

export default function ReviewsPage() {
  const { currentUser } = useApp();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  
  // Форма отзыва
  const [reviewForm, setReviewForm] = useState({
    rating: 5,
    text: ''
  });

  // Загрузка отзывов
  useEffect(() => {
    const loadReviews = async () => {
      setLoading(true);
      try {
        // Загружаем реальные отзывы из API
        const response = await fetch('/api/reviews');
        const result = await response.json();
        
        if (result.success && result.data) {
          setReviews(result.data);
        } else {
          console.error('Error loading reviews:', result.error);
          setReviews([]);
        }
      } catch (error) {
        console.error('Error loading reviews:', error);
        setReviews([]);
      } finally {
        setLoading(false);
      }
    };

    loadReviews();
  }, []);

  // Отправка отзыва
  const handleSubmitReview = async () => {
    if (!reviewForm.text.trim()) {
      setMessage({ type: 'error', text: 'Напишите текст отзыва' });
      return;
    }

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
          username: currentUser?.username || 'anonymous',
          rating: reviewForm.rating,
          text: reviewForm.text
        })
      });

      const result = await response.json();
      
      if (result.success && result.data) {
        // Добавляем новый отзыв в список
        setReviews(prev => [result.data, ...prev]);
        setReviewForm({ rating: 5, text: '' });
        setShowForm(false);
        setMessage({ type: 'success', text: 'Отзыв успешно отправлен!' });
        
        // Скрываем сообщение через 3 секунды
        setTimeout(() => setMessage(null), 3000);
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

  // Лайк отзыва
  const handleLikeReview = (reviewId: string) => {
    setReviews(prev => prev.map(review => 
      review.id === reviewId 
        ? { 
            ...review, 
            isLiked: !review.isLiked,
            likes: review.isLiked ? review.likes - 1 : review.likes + 1
          }
        : review
    ));
  };

  // Рендер звезд рейтинга
  const renderStars = (rating: number, interactive = false, onRatingChange?: (rating: number) => void) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            onClick={() => interactive && onRatingChange?.(star)}
            disabled={!interactive}
            className={`transition-colors ${interactive ? 'hover:scale-110' : ''}`}
          >
            <Star 
              className={`h-4 w-4 ${
                star <= rating 
                  ? 'text-yellow-400 fill-yellow-400' 
                  : 'text-white/30'
              }`} 
            />
          </button>
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-white/60">Загрузка отзывов...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="max-w-md mx-auto p-4">
        {/* Заголовок */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-6 pt-4"
        >
          <div className="w-16 h-16 bg-gradient-to-r from-purple-400 to-pink-500 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <MessageSquare className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">Отзывы пользователей</h1>
          <p className="text-white/60 text-sm">Поделитесь своим мнением о сервисе</p>
        </motion.div>

        {/* Сообщение */}
        <AnimatePresence>
          {message && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className={`mb-4 flex items-center gap-2 p-3 rounded-2xl text-sm ${
                message.type === 'success'
                  ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                  : 'bg-red-500/20 text-red-400 border border-red-500/30'
              }`}
            >
              {message.type === 'success' ? (
                <CheckCircle className="h-4 w-4" />
              ) : (
                <AlertCircle className="h-4 w-4" />
              )}
              {message.text}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Кнопка добавления отзыва */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6"
        >
          <Button
            onClick={() => setShowForm(!showForm)}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white border-0 py-3 rounded-2xl font-medium"
          >
            <MessageSquare className="h-4 w-4 mr-2" />
            {showForm ? 'Скрыть форму' : 'Написать отзыв'}
          </Button>
        </motion.div>

        {/* Форма отзыва */}
        <AnimatePresence>
          {showForm && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-6 overflow-hidden"
            >
              <div className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm border border-white/20 rounded-3xl p-6">
                <h3 className="text-lg font-medium text-white mb-4">Ваш отзыв</h3>
                
                {/* Рейтинг */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-white/80 mb-2">
                    Оценка сервиса
                  </label>
                  <div className="flex items-center gap-2">
                    {renderStars(reviewForm.rating, true, (rating) => 
                      setReviewForm(prev => ({ ...prev, rating }))
                    )}
                    <span className="text-white/60 text-sm ml-2">({reviewForm.rating}/5)</span>
                  </div>
                </div>

                {/* Текст отзыва */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-white/80 mb-2">
                    Ваше мнение
                  </label>
                  <textarea
                    value={reviewForm.text}
                    onChange={(e) => setReviewForm(prev => ({ ...prev, text: e.target.value }))}
                    placeholder="Расскажите о своем опыте использования VPN..."
                    rows={4}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-2xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all resize-none"
                  />
                  <div className="text-xs text-white/50 mt-1">
                    {reviewForm.text.length}/500 символов
                  </div>
                </div>

                {/* Кнопки */}
                <div className="flex gap-3">
                  <Button
                    onClick={() => setShowForm(false)}
                    variant="outline"
                    className="flex-1 border-white/20 text-white hover:bg-white/10"
                  >
                    Отмена
                  </Button>
                  <Button
                    onClick={handleSubmitReview}
                    disabled={submitting || !reviewForm.text.trim()}
                    className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white border-0"
                  >
                    {submitting ? (
                      <div className="flex items-center gap-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                        Отправка...
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <Send className="h-4 w-4" />
                        Отправить
                      </div>
                    )}
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Статистика */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-3 gap-3 mb-6"
        >
          <div className="bg-white/5 rounded-2xl p-4 text-center border border-white/10">
            <MessageSquare className="h-6 w-6 text-purple-400 mx-auto mb-2" />
            <div className="text-xl font-bold text-white">{reviews.length}</div>
            <div className="text-xs text-white/60">Отзывов</div>
          </div>
          <div className="bg-white/5 rounded-2xl p-4 text-center border border-white/10">
            <Star className="h-6 w-6 text-yellow-400 mx-auto mb-2" />
            <div className="text-xl font-bold text-white">
              {reviews.length > 0 ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1) : '0'}
            </div>
            <div className="text-xs text-white/60">Средняя оценка</div>
          </div>
          <div className="bg-white/5 rounded-2xl p-4 text-center border border-white/10">
            <Heart className="h-6 w-6 text-red-400 mx-auto mb-2" />
            <div className="text-xl font-bold text-white">
              {reviews.reduce((sum, r) => sum + r.likes, 0)}
            </div>
            <div className="text-xs text-white/60">Лайков</div>
          </div>
        </motion.div>

        {/* Список отзывов */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="space-y-4"
        >
          {reviews.length === 0 ? (
            <div className="text-center py-12">
              <MessageSquare className="h-12 w-12 text-white/30 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-white mb-2">Пока нет отзывов</h3>
              <p className="text-white/60 text-sm">
                Станьте первым, кто оставит отзыв о нашем VPN сервисе!
              </p>
            </div>
          ) : (
            reviews.map((review, index) => (
            <motion.div
              key={review.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * index }}
              className="bg-gradient-to-r from-white/10 to-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-4"
            >
              {/* Заголовок отзыва */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-purple-400 to-pink-400 rounded-2xl flex items-center justify-center">
                    <User className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <div className="font-medium text-white">{review.username}</div>
                    <div className="flex items-center gap-2 text-xs text-white/60">
                      <Calendar className="h-3 w-3" />
                      {new Date(review.date).toLocaleDateString('ru-RU')}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  {renderStars(review.rating)}
                </div>
              </div>

              {/* Текст отзыва */}
              <p className="text-white/80 text-sm mb-3 leading-relaxed">
                {review.text}
              </p>

              {/* Действия */}
              <div className="flex items-center justify-between">
                <button
                  onClick={() => handleLikeReview(review.id)}
                  className={`flex items-center gap-2 px-3 py-1 rounded-xl text-sm transition-all ${
                    review.isLiked
                      ? 'bg-red-500/20 text-red-400'
                      : 'bg-white/5 text-white/60 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <ThumbsUp className={`h-4 w-4 ${review.isLiked ? 'fill-current' : ''}`} />
                  {review.likes}
                </button>
                
                <Badge className="bg-white/10 text-white/70 border-white/20 text-xs">
                  {review.rating === 5 ? 'Отлично' : 
                   review.rating === 4 ? 'Хорошо' : 
                   review.rating === 3 ? 'Нормально' : 
                   review.rating === 2 ? 'Плохо' : 'Ужасно'}
                </Badge>
              </div>
            </motion.div>
          )))}
        </motion.div>

        {/* Информация */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-6 bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-400/20 rounded-2xl p-4"
        >
          <div className="text-center">
            <MessageSquare className="h-6 w-6 text-purple-400 mx-auto mb-2" />
            <div className="text-sm text-white/80 font-medium mb-1">Ваше мнение важно!</div>
            <div className="text-xs text-white/60">
              Помогите другим пользователям сделать правильный выбор
            </div>
          </div>
        </motion.div>
      </div>


    </div>
  );
}