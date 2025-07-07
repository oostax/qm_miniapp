'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { SetupInstructions } from '@/components/help/SetupInstructions';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { ArrowLeft, HelpCircle, MessageCircle } from 'lucide-react';

export default function HelpPage() {
  const router = useRouter();
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // В реальном приложении здесь должна быть логика отправки формы
    alert('Сообщение отправлено! Мы свяжемся с вами в ближайшее время.');
    setContactForm({ name: '', email: '', message: '' });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Справка и поддержка</CardTitle>
              <CardDescription>
                Инструкции по настройке и ответы на часто задаваемые вопросы
              </CardDescription>
            </div>
            <Button variant="outline" size="icon" onClick={() => router.push('/')}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            На этой странице вы найдете инструкции по настройке VPN на различных устройствах, 
            ответы на часто задаваемые вопросы и форму для связи с нашей службой поддержки.
          </p>
        </CardContent>
      </Card>
      
      <SetupInstructions />
      
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HelpCircle className="h-5 w-5" />
            Часто задаваемые вопросы
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="item-1">
              <AccordionTrigger>Что такое VPN и зачем он нужен?</AccordionTrigger>
              <AccordionContent>
                VPN (Virtual Private Network) — это технология, которая создает защищенное соединение между вашим устройством и интернетом. 
                VPN шифрует ваш интернет-трафик и скрывает ваш IP-адрес, что повышает вашу конфиденциальность и безопасность в сети. 
                VPN также позволяет обходить географические ограничения и получать доступ к контенту, который может быть недоступен в вашем регионе.
              </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="item-2">
              <AccordionTrigger>Как узнать, работает ли VPN?</AccordionTrigger>
              <AccordionContent>
                После подключения к VPN вы можете проверить его работу несколькими способами:
                <ul className="list-disc pl-5 mt-2 space-y-1">
                  <li>Проверьте свой IP-адрес на специализированных сайтах (например, whatismyip.com) — он должен отличаться от вашего реального IP.</li>
                  <li>Убедитесь, что в строке состояния вашего устройства отображается значок VPN-соединения.</li>
                  <li>Попробуйте открыть сайт, который ранее был недоступен в вашем регионе.</li>
                </ul>
              </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="item-3">
              <AccordionTrigger>Почему скорость интернета может снижаться при использовании VPN?</AccordionTrigger>
              <AccordionContent>
                Снижение скорости при использовании VPN может происходить по нескольким причинам:
                <ul className="list-disc pl-5 mt-2 space-y-1">
                  <li>Шифрование и дешифрование данных требует дополнительных вычислительных ресурсов.</li>
                  <li>Ваш трафик проходит через дополнительный сервер, что увеличивает время отклика.</li>
                  <li>Высокая нагрузка на VPN-сервер может снижать его производительность.</li>
                </ul>
                Для достижения максимальной скорости рекомендуется выбирать ближайший к вам сервер с низкой нагрузкой.
              </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="item-4">
              <AccordionTrigger>Что делать, если VPN не подключается?</AccordionTrigger>
              <AccordionContent>
                Если у вас возникли проблемы с подключением к VPN, попробуйте следующие решения:
                <ul className="list-disc pl-5 mt-2 space-y-1">
                  <li>Проверьте подключение к интернету.</li>
                  <li>Перезапустите VPN-клиент.</li>
                  <li>Попробуйте подключиться к другому серверу.</li>
                  <li>Временно отключите антивирус или брандмауэр.</li>
                  <li>Обновите VPN-клиент до последней версии.</li>
                  <li>Перезагрузите ваше устройство.</li>
                </ul>
                Если проблема не решается, обратитесь в нашу службу поддержки.
              </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="item-5">
              <AccordionTrigger>Как продлить подписку?</AccordionTrigger>
              <AccordionContent>
                Для продления подписки:
                <ul className="list-disc pl-5 mt-2 space-y-1">
                  <li>Войдите в свой личный кабинет.</li>
                  <li>Перейдите в раздел "Магазин".</li>
                  <li>Выберите подходящий тарифный план.</li>
                  <li>Следуйте инструкциям для оплаты.</li>
                </ul>
                После успешной оплаты ваша подписка будет автоматически продлена, и вы получите уведомление на электронную почту.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5" />
            Связаться с поддержкой
          </CardTitle>
          <CardDescription>
            Если у вас остались вопросы, заполните форму ниже, и мы свяжемся с вами
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleContactSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label htmlFor="name" className="text-sm font-medium">
                  Ваше имя
                </label>
                <input
                  id="name"
                  type="text"
                  className="w-full p-2 rounded-md border border-input bg-background"
                  value={contactForm.name}
                  onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-medium">
                  Электронная почта
                </label>
                <input
                  id="email"
                  type="email"
                  className="w-full p-2 rounded-md border border-input bg-background"
                  value={contactForm.email}
                  onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <label htmlFor="message" className="text-sm font-medium">
                Сообщение
              </label>
              <textarea
                id="message"
                className="w-full p-2 rounded-md border border-input bg-background min-h-[100px]"
                value={contactForm.message}
                onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                required
              />
            </div>
            <Button type="submit" className="w-full">
              Отправить сообщение
            </Button>
          </form>
          
          <div className="mt-6 pt-6 border-t border-border">
            <h4 className="font-medium mb-2">Другие способы связи</h4>
            <div className="space-y-2">
              <p className="text-sm">
                <strong>Telegram:</strong> @qmvpn_support
              </p>
              <p className="text-sm">
                <strong>Email:</strong> support@qmvpn.ru
              </p>
              <p className="text-sm">
                <strong>Время работы:</strong> Ежедневно с 9:00 до 21:00 (МСК)
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}