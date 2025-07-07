'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Laptop, Smartphone, Monitor, HelpCircle } from 'lucide-react';

interface InstructionStep {
  title: string;
  description: string;
  image?: string;
}

interface DeviceInstructions {
  title: string;
  description: string;
  steps: InstructionStep[];
}

const instructions: Record<string, DeviceInstructions> = {
  android: {
    title: 'Настройка на Android',
    description: 'Пошаговая инструкция по настройке VPN на устройствах Android',
    steps: [
      {
        title: 'Шаг 1: Установите приложение',
        description: 'Скачайте и установите приложение V2rayNG из Google Play Store или с нашего сайта.',
      },
      {
        title: 'Шаг 2: Импортируйте конфигурацию',
        description: 'Откройте приложение V2rayNG и нажмите на кнопку "+" в правом верхнем углу. Выберите "Импорт конфигурации из буфера обмена" или "Сканировать QR-код".',
      },
      {
        title: 'Шаг 3: Вставьте ссылку подписки',
        description: 'Вставьте ссылку подписки, которую вы скопировали из личного кабинета, или отсканируйте QR-код.',
      },
      {
        title: 'Шаг 4: Подключитесь к VPN',
        description: 'Выберите сервер из списка и нажмите на кнопку подключения в нижней части экрана.',
      },
      {
        title: 'Шаг 5: Проверьте подключение',
        description: 'Убедитесь, что подключение установлено. В верхней части экрана должен появиться значок VPN.',
      },
    ],
  },
  ios: {
    title: 'Настройка на iOS',
    description: 'Пошаговая инструкция по настройке VPN на устройствах iPhone и iPad',
    steps: [
      {
        title: 'Шаг 1: Установите приложение',
        description: 'Скачайте и установите приложение Shadowrocket из App Store.',
      },
      {
        title: 'Шаг 2: Импортируйте конфигурацию',
        description: 'Откройте приложение Shadowrocket. Перейдите в раздел "Конфигурация" и нажмите на кнопку "+" в правом верхнем углу.',
      },
      {
        title: 'Шаг 3: Добавьте ссылку подписки',
        description: 'Вставьте ссылку подписки, которую вы скопировали из личного кабинета, и нажмите "Готово".',
      },
      {
        title: 'Шаг 4: Подключитесь к VPN',
        description: 'Вернитесь на главный экран приложения, выберите сервер и нажмите на переключатель для подключения.',
      },
      {
        title: 'Шаг 5: Разрешите подключение',
        description: 'При первом подключении iOS запросит разрешение на установку VPN-профиля. Нажмите "Разрешить".',
      },
    ],
  },
  windows: {
    title: 'Настройка на Windows',
    description: 'Пошаговая инструкция по настройке VPN на компьютерах с Windows',
    steps: [
      {
        title: 'Шаг 1: Скачайте клиент',
        description: 'Скачайте и установите клиент V2rayN с нашего сайта или с GitHub.',
      },
      {
        title: 'Шаг 2: Запустите программу',
        description: 'Запустите V2rayN. Программа будет отображаться в системном трее (в правом нижнем углу экрана).',
      },
      {
        title: 'Шаг 3: Импортируйте конфигурацию',
        description: 'Щелкните правой кнопкой мыши по иконке V2rayN в системном трее и выберите "Импорт из буфера обмена" > "Импортировать URL подписки из буфера обмена".',
      },
      {
        title: 'Шаг 4: Обновите подписку',
        description: 'Щелкните правой кнопкой мыши по иконке V2rayN и выберите "Обновить подписку". Дождитесь завершения обновления.',
      },
      {
        title: 'Шаг 5: Подключитесь к VPN',
        description: 'Выберите сервер из списка, щелкните правой кнопкой мыши по иконке V2rayN и выберите "Системный прокси" > "Глобальный режим".',
      },
    ],
  },
  macos: {
    title: 'Настройка на macOS',
    description: 'Пошаговая инструкция по настройке VPN на компьютерах Mac',
    steps: [
      {
        title: 'Шаг 1: Установите клиент',
        description: 'Скачайте и установите клиент V2rayU с нашего сайта или с GitHub.',
      },
      {
        title: 'Шаг 2: Запустите программу',
        description: 'Запустите V2rayU. Программа будет отображаться в строке меню (в верхней части экрана).',
      },
      {
        title: 'Шаг 3: Импортируйте конфигурацию',
        description: 'Нажмите на иконку V2rayU в строке меню и выберите "Импорт конфигурации" > "Импорт из буфера обмена".',
      },
      {
        title: 'Шаг 4: Обновите подписку',
        description: 'Нажмите на иконку V2rayU и выберите "Серверы" > "Обновить подписку". Дождитесь завершения обновления.',
      },
      {
        title: 'Шаг 5: Подключитесь к VPN',
        description: 'Выберите сервер из списка, нажмите на иконку V2rayU и выберите "Включить V2Ray". Статус должен измениться на "V2Ray: Запущен".',
      },
    ],
  },
  other: {
    title: 'Другие устройства',
    description: 'Инструкции по настройке VPN на других устройствах',
    steps: [
      {
        title: 'Linux',
        description: 'Для Linux рекомендуем использовать клиент Qv2ray. Подробные инструкции доступны в нашей базе знаний.',
      },
      {
        title: 'Роутеры',
        description: 'Для настройки VPN на роутерах с прошивкой OpenWrt используйте пакет v2ray. Подробные инструкции доступны в нашей базе знаний.',
      },
      {
        title: 'Smart TV',
        description: 'Для Smart TV на базе Android используйте приложение V2rayNG из Google Play Store. Для других моделей настройте VPN на уровне роутера.',
      },
      {
        title: 'Игровые консоли',
        description: 'Для PlayStation, Xbox и других консолей рекомендуется настраивать VPN на уровне роутера.',
      },
      {
        title: 'Нужна помощь?',
        description: 'Если у вас возникли трудности с настройкой VPN, обратитесь в нашу службу поддержки через Telegram или электронную почту.',
      },
    ],
  },
};

export function SetupInstructions() {
  const [activeDevice, setActiveDevice] = useState<string>('android');

  return (
    <Card>
      <CardHeader>
        <CardTitle>Инструкции по настройке</CardTitle>
        <CardDescription>
          Выберите ваше устройство для просмотра инструкций по настройке VPN
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="android" value={activeDevice} onValueChange={setActiveDevice} className="w-full">
          <TabsList className="grid grid-cols-5 w-full">
            <TabsTrigger value="android" className="flex flex-col items-center py-2">
              <Smartphone className="h-4 w-4 mb-1" />
              <span className="text-xs">Android</span>
            </TabsTrigger>
            <TabsTrigger value="ios" className="flex flex-col items-center py-2">
              <Smartphone className="h-4 w-4 mb-1" />
              <span className="text-xs">iOS</span>
            </TabsTrigger>
            <TabsTrigger value="windows" className="flex flex-col items-center py-2">
              <Monitor className="h-4 w-4 mb-1" />
              <span className="text-xs">Windows</span>
            </TabsTrigger>
            <TabsTrigger value="macos" className="flex flex-col items-center py-2">
              <Laptop className="h-4 w-4 mb-1" />
              <span className="text-xs">macOS</span>
            </TabsTrigger>
            <TabsTrigger value="other" className="flex flex-col items-center py-2">
              <HelpCircle className="h-4 w-4 mb-1" />
              <span className="text-xs">Другие</span>
            </TabsTrigger>
          </TabsList>
          
          {Object.entries(instructions).map(([key, device]) => (
            <TabsContent key={key} value={key} className="mt-4">
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-medium">{device.title}</h3>
                  <p className="text-sm text-muted-foreground">{device.description}</p>
                </div>
                
                <div className="space-y-4">
                  {device.steps.map((step, index) => (
                    <Card key={index} className="overflow-hidden">
                      <CardContent className="p-4">
                        <h4 className="font-medium mb-1">{step.title}</h4>
                        <p className="text-sm text-muted-foreground">{step.description}</p>
                        {step.image && (
                          <div className="mt-2">
                            <Image 
                              src={step.image} 
                              alt={`Иллюстрация к шагу ${index + 1}`} 
                              className="rounded-md w-full max-w-md mx-auto"
                              width={500}
                              height={300}
                            />
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
                
                <div className="flex justify-center mt-6">
                  <Button 
                    variant="outline"
                    onClick={() => {
                      // В реальном приложении здесь может быть ссылка на подробную документацию
                      alert('Переход к подробной документации');
                    }}
                  >
                    Подробная документация
                  </Button>
                </div>
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </CardContent>
    </Card>
  );
}