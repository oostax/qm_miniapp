'use client';

import { useState } from 'react';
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

// Схема валидации формы
const formSchema = z.object({
  username: z.string().min(3, {
    message: 'Имя пользователя должно содержать не менее 3 символов',
  }),
  data_limit: z.string().optional(),
  expire: z.string().optional(),
  telegram_id: z.string().optional(),
});

export function CreateUserForm({ onSuccess }: { onSuccess?: () => void }) {
  const { api } = useApp();
  const [isLoading, setIsLoading] = useState(false);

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

  // Обработчик отправки формы
  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      setIsLoading(true);
      
      // Преобразование значений
      const dataLimit = values.data_limit ? parseInt(values.data_limit) * 1024 * 1024 * 1024 : undefined; // Конвертация ГБ в байты
      const expire = values.expire ? Math.floor(new Date(values.expire).getTime() / 1000) : undefined; // Конвертация даты в UNIX timestamp
      
      // Создание пользователя через API
      await api.createUser({
        username: values.username,
        data_limit: dataLimit,
        expire,
        telegram_id: values.telegram_id || undefined,
      });
      
      toast.success(`Пользователь ${values.username} успешно создан`);
      form.reset();
      
      // Вызов колбэка при успешном создании
      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      console.error('Ошибка при создании пользователя:', error);
      toast.error('Не удалось создать пользователя. Пожалуйста, попробуйте снова.');
    } finally {
      setIsLoading(false);
    }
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
        
        <Button type="submit" disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Создание...
            </>
          ) : (
            'Создать пользователя'
          )}
        </Button>
      </form>
    </Form>
  );
}