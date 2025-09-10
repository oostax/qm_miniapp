'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Star, MessageSquare, Send, X } from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  username: string;
  onFeedbackSubmitted: () => void;
}

export function FeedbackModal({ isOpen, onClose, username, onFeedbackSubmitted }: FeedbackModalProps) {
  const [rating, setRating] = useState(5);
  const [feedback, setFeedback] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!feedback.trim()) {
      toast.error('Пожалуйста, напишите отзыв');
      return;
    }

    try {
      setSubmitting(true);
      
      const response = await fetch('/api/gamification/submit-feedback', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username,
          feedback: feedback.trim(),
          rating
        }),
      });

      const result = await response.json();
      
      if (result.success) {
        toast.success('Спасибо за отзыв! Теперь вы можете получить награду');
        onFeedbackSubmitted();
        onClose();
        setFeedback('');
        setRating(5);
      } else {
        toast.error(result.error || 'Ошибка отправки отзыва');
      }
    } catch (error) {
      console.error('Error submitting feedback:', error);
      toast.error('Ошибка отправки отзыва');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl border border-white/20 rounded-3xl p-6 max-w-md w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-2xl flex items-center justify-center">
                  <MessageSquare className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white">Оставить отзыв</h3>
                  <p className="text-sm text-white/60">Помогите нам стать лучше</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={onClose}
                className="text-white/60 hover:text-white hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            {/* Рейтинг */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-white/80 mb-3">
                Оцените наш сервис
              </label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setRating(star)}
                    className="transition-colors"
                  >
                    <Star
                      className={`h-6 w-6 ${
                        star <= rating
                          ? 'text-yellow-400 fill-yellow-400'
                          : 'text-white/30'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Текст отзыва */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-white/80 mb-3">
                Ваш отзыв
              </label>
              <textarea
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="Расскажите о вашем опыте использования VPN..."
                className="w-full h-24 bg-white/5 border border-white/20 rounded-xl px-3 py-2 text-white placeholder-white/40 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                maxLength={500}
              />
              <div className="text-xs text-white/40 mt-1 text-right">
                {feedback.length}/500
              </div>
            </div>

            {/* Награда */}
            <div className="mb-6 p-3 bg-green-500/10 border border-green-500/20 rounded-xl">
              <div className="flex items-center gap-2 text-green-400 text-sm">
                <Star className="h-4 w-4" />
                <span>Награда: +1 день подписки</span>
              </div>
            </div>

            {/* Кнопки */}
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={onClose}
                className="flex-1 bg-white/5 border-white/20 text-white hover:bg-white/10"
              >
                Отмена
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={submitting || !feedback.trim()}
                className="flex-1 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white border-0"
              >
                {submitting ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                ) : (
                  <Send className="h-4 w-4 mr-2" />
                )}
                {submitting ? 'Отправка...' : 'Отправить'}
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}