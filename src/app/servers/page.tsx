'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Server, Globe, Wifi, Activity } from 'lucide-react';
import { formatSpeed } from '@/lib/utils';

interface ServerInfo {
  id: string;
  name: string;
  location: string;
  flag: string;
  status: 'online' | 'offline' | 'maintenance';
  load: number;
  ping: number;
  speed: number;
}

export default function ServersPage() {
  const router = useRouter();
  const { isAuthenticated } = useApp();
  const [servers, setServers] = useState<ServerInfo[]>([
    {
      id: 'nl1',
      name: 'Нидерланды 1',
      location: 'Амстердам',
      flag: '🇳🇱',
      status: 'online',
      load: 45,
      ping: 80,
      speed: 1000,
    },
    {
      id: 'de1',
      name: 'Германия 1',
      location: 'Франкфурт',
      flag: '🇩🇪',
      status: 'online',
      load: 30,
      ping: 60,
      speed: 1000,
    },
    {
      id: 'us1',
      name: 'США 1',
      location: 'Нью-Йорк',
      flag: '🇺🇸',
      status: 'online',
      load: 70,
      ping: 150,
      speed: 500,
    },
    {
      id: 'sg1',
      name: 'Сингапур 1',
      location: 'Сингапур',
      flag: '🇸🇬',
      status: 'maintenance',
      load: 0,
      ping: 0,
      speed: 0,
    },
  ]);
  
  const [loading, setLoading] = useState(false);

  // Имитация загрузки данных о серверах
  useEffect(() => {
    setLoading(true);
    // В реальном приложении здесь был бы запрос к API
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1000);
    
    return () => clearTimeout(timer);
  }, []);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'online':
        return <Badge variant="success">Онлайн</Badge>;
      case 'offline':
        return <Badge variant="destructive">Офлайн</Badge>;
      case 'maintenance':
        return <Badge variant="outline">Техобслуживание</Badge>;
      default:
        return <Badge>Неизвестно</Badge>;
    }
  };

  const getLoadColor = (load: number) => {
    if (load < 50) return 'text-green-500';
    if (load < 80) return 'text-yellow-500';
    return 'text-red-500';
  };

  return (
    <div className="space-y-6 pb-32">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Серверы QMVPN</CardTitle>
              <CardDescription>
                Список доступных серверов и их статус
              </CardDescription>
            </div>
            <Button variant="outline" size="icon" onClick={() => router.push('/')}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            Выберите сервер с наименьшей нагрузкой и пингом для лучшей производительности.
          </p>
        </CardContent>
      </Card>
      
      {loading ? (
        <div className="flex justify-center py-8">
          <Server className="h-8 w-8 animate-pulse text-muted-foreground" />
        </div>
      ) : (
        <div className="space-y-4">
          {servers.map((server) => (
            <Card key={server.id} className={server.status === 'maintenance' ? 'opacity-70' : ''}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="text-2xl">{server.flag}</div>
                    <div>
                      <h3 className="font-medium">{server.name}</h3>
                      <div className="flex items-center text-sm text-muted-foreground">
                        <Globe className="h-3 w-3 mr-1" />
                        <span>{server.location}</span>
                      </div>
                    </div>
                  </div>
                  <div>
                    {getStatusBadge(server.status)}
                  </div>
                </div>
                
                {server.status === 'online' && (
                  <div className="grid grid-cols-3 gap-4 mt-4 text-sm">
                    <div className="flex flex-col items-center">
                      <div className="text-muted-foreground mb-1">Нагрузка</div>
                      <div className={`font-medium ${getLoadColor(server.load)}`}>{server.load}%</div>
                    </div>
                    <div className="flex flex-col items-center">
                      <div className="text-muted-foreground mb-1">Пинг</div>
                      <div className="font-medium">{server.ping} мс</div>
                    </div>
                    <div className="flex flex-col items-center">
                      <div className="text-muted-foreground mb-1">Скорость</div>
                      <div className="font-medium">{formatSpeed(server.speed)}</div>
                    </div>
                  </div>
                )}
                
                {server.status === 'maintenance' && (
                  <div className="mt-4 text-sm text-muted-foreground">
                    Сервер находится на техническом обслуживании. Пожалуйста, выберите другой сервер.
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
