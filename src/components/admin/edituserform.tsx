'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { useApp } from '@/lib/context';
import { Loader2 } from 'lucide-react';
import { formatDate } from '@/lib/utils';

// Схема валидации формы
const formSchema = z.object({
  username: z.string().min(3, {
    message: 'Имя пользователя должно содержать не менее 3 символов',
  }),
  data_limit: z.string().optional(),
  expire: z.string().optional(),
  telegram_id: z.string().optional(),
});

interface EditUserFormProps {
  userId: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function EditUserForm({ userId, onSuccess, onCancel }: EditUserFormProps) {
  const { api } = useApp();
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);

  // Инициализация формы с react-hook-form
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: '',
      data_limit: '',
      expire: '',
      telegram_id: '',
    },
  });

  // Загрузка данных пользователя
  useEffect(() => {
    async function fetchUserData() {
      try {
        setIsFetching(true);
        const user = await api.getUser(userId);
        
        // Форматирование данных для формы
        form.reset({
          username: user.username,
          data_limit: user.data_limit ? String(Math.round(user.data_limit / (1024 * 1024 * 1024))) : '', // Конвертация байт в ГБ
          expire: user.expire ? formatDate(new Date(user.expire * 1000), 'yyyy-MM-dd') : '', // Конвертация UNIX timestamp в формат даты
          telegram_id: user.telegram_id || '',
        });
      } catch (error) {
        console.error('Ошибка при загрузке данных пользователя:', error);
        toast.error('Не удалось загрузить данные пользователя');
      } finally {
        setIsFetching(false);
      }
    }

    fetchUserData();
  }, [userId, api, form]);

  // Обработчик отправки формы
  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      setIsLoading(true);
      
      // Преобразование значений
      const dataLimit = values.data_limit ? parseInt(values.data_limit) * 1024 * 1024 * 1024 : undefined; // Конвертация ГБ в байты
      const expire = values.expire ? Math.floor(new Date(values.expire).getTime() / 1000) : undefined; // Конвертация даты в UNIX timestamp
      
      // Обновление пользователя через API
      await api.updateUser(userId, {
        username: values.username,
        data_limit: dataLimit,
        expire,
        telegram_id: values.telegram_id || undefined,
      });
      
      toast.success(`Пользователь ${values.username} успешно обновлен`);
      
      // Вызов колбэка при успешном обновлении
      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      console.error('Ошибка при обновлении пользователя:', error);
      toast.error('Не удалось обновить пользователя. Пожалуйста, попробуйте снова.');
    } finally {
      setIsLoading(false);
    }
  }

  if (isFetching) {
    return (
      <div className="flex justify-center items-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="username"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Имя пользователя</FormLabel>
              <FormControl>
                <Input placeholder="username" {...field} />
              </FormControl>
              <FormDescription>
                Имя пользователя для доступа к VPN (без @)
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="data_limit"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Лимит трафика (ГБ)</FormLabel>
              <FormControl>
                <Input type="number" placeholder="100" {...field} />
              </FormControl>
              <FormDescription>
                Оставьте пустым для безлимитного трафика
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="expire"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Дата истечения</FormLabel>
              <FormControl>
                <Input type="date" {...field} />
              </FormControl>
              <FormDescription>
                Оставьте пустым для бессрочного доступа
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="telegram_id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Telegram ID</FormLabel>
              <FormControl>
                <Input placeholder="12345678" {...field} />
              </FormControl>
              <FormDescription>
                ID пользователя в Telegram (опционально)
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <div className="flex justify-end space-x-2">
          {onCancel && (
            <Button type="button" variant="outline" onClick={onCancel}>
              Отмена
            </Button>
          )}
          <Button type="submit" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Сохранение...
              </>
            ) : (
              'Сохранить изменения'
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}