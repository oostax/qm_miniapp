'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Laptop, Smartphone, Monitor, Copy, Check } from 'lucide-react';

export function SetupInstructions() {
  const [activeTab, setActiveTab] = useState('windows');
  const [copied, setCopied] = useState<string | null>(null);

  // Функция для копирования текста в буфер обмена
  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Инструкции по настройке</CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid grid-cols-3 mb-4">
            <TabsTrigger value="windows" className="flex items-center gap-2">
              <Monitor className="h-4 w-4" />
              Windows
            </TabsTrigger>
            <TabsTrigger value="android" className="flex items-center gap-2">
              <Smartphone className="h-4 w-4" />
              Android
            </TabsTrigger>
            <TabsTrigger value="ios" className="flex items-center gap-2">
              <Smartphone className="h-4 w-4" />
              iOS
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="windows" className="space-y-4">
            <div className="space-y-2">
              <h3 className="text-lg font-medium">Настройка V2rayN для Windows</h3>
              <ol className="list-decimal pl-5 space-y-4">
                <li>
                  <p>Скачайте и установите клиент V2rayN:</p>
                  <a 
                    href="https://github.com/2dust/v2rayN/releases" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-primary hover:underline block mt-1"
                  >
                    Скачать V2rayN
                  </a>
                </li>
                <li>
                  <p>Запустите программу V2rayN</p>
                </li>
                <li>
                  <p>Нажмите правой кнопкой мыши на значок V2rayN в трее и выберите <strong>Subscription</strong> → <strong>Subscription setting</strong></p>
                </li>
                <li>
                  <p>Нажмите кнопку <strong>Add</strong> и введите следующие данные:</p>
                  <ul className="list-disc pl-5 mt-1">
                    <li><strong>Remarks:</strong> QMVPN</li>
                    <li>
                      <div className="flex items-center mt-1">
                        <strong className="mr-2">URL:</strong>
                        <code className="bg-muted px-2 py-1 rounded text-sm flex-1">https://qmvpn.ru/sub/YOUR_USERNAME</code>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="ml-2"
                          onClick={() => copyToClipboard('https://qmvpn.ru/sub/YOUR_USERNAME', 'windows-url')}
                        >
                          {copied === 'windows-url' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                        </Button>
                      </div>
                    </li>
                  </ul>
                </li>
                <li>
                  <p>Нажмите <strong>OK</strong> для сохранения</p>
                </li>
                <li>
                  <p>Нажмите правой кнопкой мыши на значок V2rayN в трее и выберите <strong>Subscription</strong> → <strong>Update subscription</strong></p>
                </li>
                <li>
                  <p>После обновления выберите сервер из списка и нажмите <strong>Set as default server</strong></p>
                </li>
                <li>
                  <p>Готово! Теперь ваш VPN подключен и работает</p>
                </li>
              </ol>
            </div>
          </TabsContent>
          
          <TabsContent value="android" className="space-y-4">
            <div className="space-y-2">
              <h3 className="text-lg font-medium">Настройка V2rayNG для Android</h3>
              <ol className="list-decimal pl-5 space-y-4">
                <li>
                  <p>Скачайте и установите клиент V2rayNG:</p>
                  <a 
                    href="https://play.google.com/store/apps/details?id=com.v2ray.ang" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-primary hover:underline block mt-1"
                  >
                    Скачать V2rayNG из Google Play
                  </a>
                </li>
                <li>
                  <p>Запустите приложение V2rayNG</p>
                </li>
                <li>
                  <p>Нажмите на три точки в правом верхнем углу и выберите <strong>Subscription setting</strong></p>
                </li>
                <li>
                  <p>Нажмите на значок + и введите следующие данные:</p>
                  <ul className="list-disc pl-5 mt-1">
                    <li><strong>Remarks:</strong> QMVPN</li>
                    <li>
                      <div className="flex items-center mt-1">
                        <strong className="mr-2">URL:</strong>
                        <code className="bg-muted px-2 py-1 rounded text-sm flex-1">https://qmvpn.ru/sub/YOUR_USERNAME</code>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="ml-2"
                          onClick={() => copyToClipboard('https://qmvpn.ru/sub/YOUR_USERNAME', 'android-url')}
                        >
                          {copied === 'android-url' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                        </Button>
                      </div>
                    </li>
                  </ul>
                </li>
                <li>
                  <p>Нажмите <strong>OK</strong> для сохранения</p>
                </li>
                <li>
                  <p>Вернитесь на главный экран, нажмите на три точки и выберите <strong>Update subscription</strong></p>
                </li>
                <li>
                  <p>После обновления выберите сервер из списка</p>
                </li>
                <li>
                  <p>Нажмите на кнопку V в нижней части экрана для подключения</p>
                </li>
                <li>
                  <p>Готово! Теперь ваш VPN подключен и работает</p>
                </li>
              </ol>
            </div>
          </TabsContent>
          
          <TabsContent value="ios" className="space-y-4">
            <div className="space-y-2">
              <h3 className="text-lg font-medium">Настройка Shadowrocket для iOS</h3>
              <ol className="list-decimal pl-5 space-y-4">
                <li>
                  <p>Скачайте и установите клиент Shadowrocket из App Store:</p>
                  <a 
                    href="https://apps.apple.com/app/shadowrocket/id932747118" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-primary hover:underline block mt-1"
                  >
                    Скачать Shadowrocket из App Store
                  </a>
                </li>
                <li>
                  <p>Запустите приложение Shadowrocket</p>
                </li>
                <li>
                  <p>Нажмите на кнопку + в правом верхнем углу</p>
                </li>
                <li>
                  <p>Выберите тип <strong>Subscribe</strong></p>
                </li>
                <li>
                  <p>Введите следующие данные:</p>
                  <ul className="list-disc pl-5 mt-1">
                    <li><strong>URL:</strong></li>
                    <li>
                      <div className="flex items-center mt-1">
                        <code className="bg-muted px-2 py-1 rounded text-sm flex-1">https://qmvpn.ru/sub/YOUR_USERNAME</code>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="ml-2"
                          onClick={() => copyToClipboard('https://qmvpn.ru/sub/YOUR_USERNAME', 'ios-url')}
                        >
                          {copied === 'ios-url' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                        </Button>
                      </div>
                    </li>
                    <li><strong>Remarks:</strong> QMVPN</li>
                  </ul>
                </li>
                <li>
                  <p>Нажмите <strong>Done</strong> для сохранения</p>
                </li>
                <li>
                  <p>Выберите сервер из списка</p>
                </li>
                <li>
                  <p>Включите переключатель в верхней части экрана для подключения</p>
                </li>
                <li>
                  <p>При первом подключении разрешите добавление VPN-конфигурации</p>
                </li>
                <li>
                  <p>Готово! Теперь ваш VPN подключен и работает</p>
                </li>
              </ol>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}