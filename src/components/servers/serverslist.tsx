'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatSpeed } from '@/lib/utils';
import { Globe, Signal, ArrowUpDown, Clock } from 'lucide-react';

interface Server {
  id: string;
  name: string;
  country: string;
  city: string;
  ping: number;
  load: number;
  status: 'online' | 'offline' | 'maintenance';
  speed: number; // Mbps
}

// Демо-данные для серверов (в реальном приложении должны быть получены из API)
const demoServers: Server[] = [
  {
    id: 'nl-01',
    name: 'Амстердам 1',
    country: 'Нидерланды',
    city: 'Амстердам',
    ping: 45,
    load: 65,
    status: 'online',
    speed: 1000,
  },
  {
    id: 'de-01',
    name: 'Франкфурт 1',
    country: 'Германия',
    city: 'Франкфурт',
    ping: 60,
    load: 40,
    status: 'online',
    speed: 1000,
  },
  {
    id: 'us-01',
    name: 'Нью-Йорк 1',
    country: 'США',
    city: 'Нью-Йорк',
    ping: 120,
    load: 30,
    status: 'online',
    speed: 500,
  },
  {
    id: 'sg-01',
    name: 'Сингапур 1',
    country: 'Сингапур',
    city: 'Сингапур',
    ping: 180,
    load: 25,
    status: 'online',
    speed: 500,
  },
  {
    id: 'ru-01',
    name: 'Москва 1',
    country: 'Россия',
    city: 'Москва',
    ping: 15,
    load: 80,
    status: 'online',
    speed: 1000,
  },
  {
    id: 'uk-01',
    name: 'Лондон 1',
    country: 'Великобритания',
    city: 'Лондон',
    ping: 70,
    load: 55,
    status: 'maintenance',
    speed: 1000,
  },
];

export function ServersList() {
  const [servers, setServers] = useState<Server[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [sortBy, setSortBy] = useState<'ping' | 'load' | 'name'>('ping');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  useEffect(() => {
    // Имитация загрузки данных с сервера
    const fetchServers = async () => {
      setLoading(true);
      try {
        // В реальном приложении здесь должен быть запрос к API
        // const response = await fetch('/api/servers');
        // const data = await response.json();
        // setServers(data);
        
        // Используем демо-данные
        setTimeout(() => {
          setServers(demoServers);
          setLoading(false);
        }, 1000);
      } catch (error) {
        console.error('Ошибка при загрузке списка серверов:', error);
        setLoading(false);
      }
    };

    fetchServers();
  }, []);

  // Функция для сортировки серверов
  const sortedServers = [...servers].sort((a, b) => {
    let comparison = 0;
    
    if (sortBy === 'ping') {
      comparison = a.ping - b.ping;
    } else if (sortBy === 'load') {
      comparison = a.load - b.load;
    } else if (sortBy === 'name') {
      comparison = a.name.localeCompare(b.name);
    }
    
    return sortOrder === 'asc' ? comparison : -comparison;
  });

  // Функция для изменения сортировки
  const handleSort = (field: 'ping' | 'load' | 'name') => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  // Функция для определения цвета индикатора нагрузки
  const getLoadColor = (load: number) => {
    if (load < 50) return 'bg-green-500';
    if (load < 80) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  // Функция для определения цвета индикатора пинга
  const getPingColor = (ping: number) => {
    if (ping < 50) return 'text-green-500';
    if (ping < 100) return 'text-yellow-500';
    return 'text-red-500';
  };

  // Функция для определения статуса сервера
  const getStatusBadge = (status: Server['status']) => {
    switch (status) {
      case 'online':
        return <Badge variant="success">Онлайн</Badge>;
      case 'offline':
        return <Badge variant="destructive">Офлайн</Badge>;
      case 'maintenance':
        return <Badge variant="outline">Техобслуживание</Badge>;
      default:
        return <Badge variant="secondary">Неизвестно</Badge>;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Серверы VPN</CardTitle>
        <CardDescription>
          Список доступных серверов для подключения
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Button 
              variant={sortBy === 'ping' ? 'default' : 'outline'} 
              size="sm"
              onClick={() => handleSort('ping')}
            >
              <Clock className="h-4 w-4 mr-1" />
              Пинг {sortBy === 'ping' && (sortOrder === 'asc' ? '↑' : '↓')}
            </Button>
            <Button 
              variant={sortBy === 'load' ? 'default' : 'outline'} 
              size="sm"
              onClick={() => handleSort('load')}
            >
              <Signal className="h-4 w-4 mr-1" />
              Нагрузка {sortBy === 'load' && (sortOrder === 'asc' ? '↑' : '↓')}
            </Button>
            <Button 
              variant={sortBy === 'name' ? 'default' : 'outline'} 
              size="sm"
              onClick={() => handleSort('name')}
            >
              <Globe className="h-4 w-4 mr-1" />
              Название {sortBy === 'name' && (sortOrder === 'asc' ? '↑' : '↓')}
            </Button>
          </div>
          
          {loading ? (
            <div className="flex justify-center items-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : sortedServers.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              Серверы не найдены
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {sortedServers.map((server) => (
                <Card key={server.id} className="overflow-hidden">
                  <div className="p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="font-medium">{server.name}</h3>
                        <p className="text-sm text-muted-foreground">
                          {server.country}, {server.city}
                        </p>
                      </div>
                      {getStatusBadge(server.status)}
                    </div>
                    
                    <div className="grid grid-cols-3 gap-2 mt-4">
                      <div className="flex flex-col items-center">
                        <span className="text-xs text-muted-foreground">Пинг</span>
                        <span className={`font-medium ${getPingColor(server.ping)}`}>
                          {server.ping} мс
                        </span>
                      </div>
                      
                      <div className="flex flex-col items-center">
                        <span className="text-xs text-muted-foreground">Нагрузка</span>
                        <div className="w-full h-2 bg-muted rounded-full overflow-hidden mt-1">
                          <div 
                            className={`h-full ${getLoadColor(server.load)}`} 
                            style={{ width: `${server.load}%` }}
                          />
                        </div>
                        <span className="text-xs mt-1">{server.load}%</span>
                      </div>
                      
                      <div className="flex flex-col items-center">
                        <span className="text-xs text-muted-foreground">Скорость</span>
                        <div className="flex items-center">
                          <ArrowUpDown className="h-3 w-3 mr-1" />
                          <span className="font-medium">{formatSpeed(server.speed * 1024 * 1024)}</span>
                        </div>
                      </div>
                    </div>
                    
                    {server.status === 'online' && (
                      <Button 
                        className="w-full mt-4" 
                        size="sm"
                        onClick={() => {
                          // В реальном приложении здесь должна быть логика для подключения к серверу
                          alert('Подключение к серверу ' + server.name);
                        }}
                      >
                        Подключиться
                      </Button>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}