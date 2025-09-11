'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, User, Save, AlertCircle, CheckCircle, Settings as SettingsIcon, LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { useApp } from '../../lib/context';

export default function SettingsPage() {
    const router = useRouter();
    const { currentUser, updateUsername, clearLocalData } = useApp();
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    // Форма для обновления отображаемого имени
    const [formData, setFormData] = useState({
        currentDisplayName: '',
        newDisplayName: ''
    });

    useEffect(() => {
        if (currentUser) {
            setFormData(prev => ({
                ...prev,
                currentDisplayName: currentUser.username
            }));
        }
    }, [currentUser]);

    // Обработчик обновления отображаемого имени
    const handleUpdateDisplayName = async () => {
        if (!formData.newDisplayName.trim()) {
            setMessage({ type: 'error', text: 'Введите новое отображаемое имя' });
            return;
        }

        if (formData.newDisplayName === formData.currentDisplayName) {
            setMessage({ type: 'error', text: 'Новое имя должно отличаться от текущего' });
            return;
        }

        setSaving(true);
        setMessage(null);

        try {
            // Обновляем отображаемое имя локально в приложении
            await updateUsername(formData.newDisplayName);

            setMessage({ type: 'success', text: 'Отображаемое имя обновлено в приложении! Изменения видны только в этом приложении.' });

            // Обновляем форму
            setFormData(prev => ({
                ...prev,
                currentDisplayName: prev.newDisplayName,
                newDisplayName: ''
            }));

            // Возвращаемся на страницу аккаунта
            setTimeout(() => {
                router.push('/account');
            }, 2000);

        } catch (error) {
            console.error('Error updating display name:', error);
            setMessage({ type: 'error', text: 'Ошибка обновления отображаемого имени.' });
        } finally {
            setSaving(false);
        }
    };

    if (!currentUser) {
        return (
            <div className="min-h-screen bg-gradient-to-br flex items-center justify-center p-4">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-4"></div>
                    <p className="text-white/60">Загрузка...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br p-4">
            <div className="max-w-md mx-auto pb-32">
                {/* Заголовок */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-4 mb-6 pt-4"
                >
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => router.back()}
                        className="text-white hover:bg-white/10 p-2"
                    >
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-r from-purple-400 to-pink-400 rounded-2xl flex items-center justify-center">
                            <SettingsIcon className="h-5 w-5 text-white" />
                        </div>
                        <div>
                            <h1 className="text-xl font-semibold text-white">Настройки</h1>
                            <p className="text-sm text-white/60">Управление отображением</p>
                        </div>
                    </div>
                </motion.div>

                {/* Основной блок настроек */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm border border-white/20 rounded-3xl p-6 mb-6"
                >
                    {/* Текущий пользователь */}
                    <div className="mb-6">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-12 h-12 bg-gradient-to-r from-blue-400 to-purple-400 rounded-2xl flex items-center justify-center">
                                <User className="h-6 w-6 text-white" />
                            </div>
                            <div>
                                <h2 className="text-lg font-medium text-white">Текущий аккаунт</h2>
                                <p className="text-white/60 text-sm">@{currentUser.username}</p>
                            </div>
                        </div>

                        <div className="bg-white/5 rounded-2xl p-4 border border-white/10">
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                    <div className="text-white/60 mb-1">Статус</div>
                                    <Badge className={`${currentUser.status === 'active'
                                        ? 'bg-green-500/20 text-green-400 border-green-500/30'
                                        : 'bg-red-500/20 text-red-400 border-red-500/30'
                                        }`}>
                                        {currentUser.status === 'active' ? 'Активен' : 'Неактивен'}
                                    </Badge>
                                </div>
                                <div>
                                    <div className="text-white/60 mb-1">Трафик</div>
                                    <div className="text-white font-medium">
                                        {currentUser.used_traffic
                                            ? `${(currentUser.used_traffic / (1024 * 1024 * 1024)).toFixed(1)} ГБ`
                                            : '0 ГБ'
                                        }
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Форма обновления имени */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-medium text-white flex items-center gap-2">
                            <User className="h-5 w-5" />
                            Отображаемое имя
                        </h3>
                        {/* Новое отображаемое имя */}
                        <div>
                            <input
                                type="text"
                                value={formData.newDisplayName}
                                onChange={(e) => setFormData(prev => ({ ...prev, newDisplayName: e.target.value }))}
                                placeholder="Введите отображаемое имя"
                                maxLength={30}
                                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-2xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all"
                            />
                            <div className="text-xs text-white/50 mt-1">
                                {formData.newDisplayName.length}/30 символов
                            </div>
                        </div>

                        {/* Сообщение */}
                        {message && (
                            <motion.div
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className={`flex items-center gap-2 p-3 rounded-2xl text-sm ${message.type === 'success'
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

                        {/* Кнопка обновления */}
                        <Button
                            onClick={handleUpdateDisplayName}
                            disabled={saving || !formData.newDisplayName.trim()}
                            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white border-0 py-3 rounded-2xl font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {saving ? (
                                <div className="flex items-center gap-2">
                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                                    Обновление...
                                </div>
                            ) : (
                                <div className="flex items-center gap-2">
                                    <Save className="h-4 w-4" />
                                    Обновить отображаемое имя
                                </div>
                            )}
                        </Button>
                    </div>
                </motion.div>

                {/* Кнопка выхода из аккаунта */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 }}
                    className="bg-gradient-to-r from-red-500/10 to-red-600/10 border border-red-400/20 rounded-2xl p-4 mb-4"
                >
                    <div className="flex items-start gap-3">
                        <LogOut className="h-5 w-5 text-red-400 mt-0.5 flex-shrink-0" />
                        <div className="flex-1">
                            <div className="text-red-400 font-medium mb-2">Выход из аккаунта</div>
                            <div className="text-white/70 text-sm mb-3">
                                Очистить локальные данные и выйти из текущего аккаунта
                            </div>
                            <Button
                                onClick={() => {
                                    if (confirm('Вы уверены, что хотите выйти из аккаунта?')) {
                                        clearLocalData();
                                        router.push('/login');
                                    }
                                }}
                                className="bg-red-500 hover:bg-red-600 text-white text-sm px-4 py-2 rounded-xl border-0 flex items-center gap-2"
                            >
                                <LogOut className="h-4 w-4" />
                                Выйти из аккаунта
                            </Button>
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}