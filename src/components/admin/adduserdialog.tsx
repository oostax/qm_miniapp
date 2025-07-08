'use client';

import { useState } from 'react';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useApp } from "@/lib/context";
import { toast } from "sonner";
import { Plus, UserPlus } from "lucide-react";
import { formatBytes } from "@/lib/utils";

interface AddUserDialogProps {
  onUserAdded?: () => void;
}

export function AddUserDialog({ onUserAdded }: AddUserDialogProps) {
  const { api } = useApp();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Данные пользователя
  const [username, setUsername] = useState("");
  const [telegramId, setTelegramId] = useState("");
  const [useTelegramId, setUseTelegramId] = useState(false);
  const [dataLimit, setDataLimit] = useState<string>("50");
  const [dataLimitUnit, setDataLimitUnit] = useState<string>("GB");
  const [useUnlimited, setUseUnlimited] = useState(false);

  const resetForm = () => {
    setUsername("");
    setTelegramId("");
    setUseTelegramId(false);
    setDataLimit("50");
    setDataLimitUnit("GB");
    setUseUnlimited(false);
  };

  // Конвертировать размер в байты
  const calculateDataLimit = (): number | null => {
    if (useUnlimited) return null;
    
    let multiplier = 1;
    switch (dataLimitUnit) {
      case "MB": multiplier = 1024 * 1024; break;
      case "GB": multiplier = 1024 * 1024 * 1024; break;
      case "TB": multiplier = 1024 * 1024 * 1024 * 1024; break;
    }
    
    return parseInt(dataLimit) * multiplier;
  };

  const handleAddUser = async () => {
    if (!username && !telegramId) {
      toast.error("Введите имя пользователя или Telegram ID");
      return;
    }

    setLoading(true);

    try {
      // Проверяем наличие api
      if (!api) {
        toast.error('API не доступен');
        return;
      }
      
      // Если выбрано использование Telegram ID как имени пользователя
      const finalUsername = useTelegramId ? telegramId : username;
      const telegramIdNum = telegramId ? parseInt(telegramId) : undefined;
      
      // Создаем пользователя
      const result = await api.createUser({
        username: finalUsername,
        data_limit: calculateDataLimit(),
        expire: null, // Без срока истечения
        status: "active",
      }, telegramIdNum);

      if (result) {
        toast.success(`Пользователь ${finalUsername} успешно создан`);
        setOpen(false);
        resetForm();
        if (onUserAdded) onUserAdded();
      } else {
        toast.error("Не удалось создать пользователя");
      }
    } catch (error) {
      console.error("Error adding user:", error);
      toast.error("Ошибка при создании пользователя");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <UserPlus className="mr-2 h-4 w-4" />
          Добавить пользователя
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Добавить пользователя</DialogTitle>
          <DialogDescription>
            Создание нового пользователя в системе VPN
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="use-telegram-id" className="col-span-3">
              Использовать Telegram ID как имя пользователя
            </Label>
            <Switch
              id="use-telegram-id"
              checked={useTelegramId}
              onCheckedChange={setUseTelegramId}
              className="justify-self-end"
            />
          </div>
          
          {!useTelegramId && (
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="username" className="text-right">
                Имя пользователя
              </Label>
              <Input
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Введите имя пользователя"
                className="col-span-3"
              />
            </div>
          )}

          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="telegram-id" className="text-right">
              Telegram ID
            </Label>
            <Input
              id="telegram-id"
              value={telegramId}
              onChange={(e) => setTelegramId(e.target.value.replace(/[^0-9]/g, ''))}
              placeholder="Введите ID пользователя Telegram"
              className="col-span-3"
              type="number"
              required={useTelegramId}
            />
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="unlimited" className="col-span-3">
              Безлимитный трафик
            </Label>
            <Switch
              id="unlimited"
              checked={useUnlimited}
              onCheckedChange={setUseUnlimited}
              className="justify-self-end"
            />
          </div>

          {!useUnlimited && (
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="data-limit" className="text-right">
                Лимит трафика
              </Label>
              <div className="col-span-3 flex gap-2">
                <Input
                  id="data-limit"
                  value={dataLimit}
                  onChange={(e) => setDataLimit(e.target.value.replace(/[^0-9]/g, ''))}
                  className="flex-1"
                  type="number"
                />
                <Select value={dataLimitUnit} onValueChange={setDataLimitUnit}>
                  <SelectTrigger className="w-24">
                    <SelectValue placeholder="Unit" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MB">МБ</SelectItem>
                    <SelectItem value="GB">ГБ</SelectItem>
                    <SelectItem value="TB">ТБ</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button onClick={handleAddUser} disabled={loading}>
            {loading ? "Добавление..." : "Добавить пользователя"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
} 