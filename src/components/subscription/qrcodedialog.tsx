'use client';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { QrCode, Copy, Download } from 'lucide-react';
import { toast } from 'sonner';
import { useEffect, useRef, useState } from 'react';

interface QRCodeDialogProps {
  isOpen: boolean;
  onClose: () => void;
  subscriptionUrl: string;
  username: string;
}

export function QRCodeDialog({
  isOpen,
  onClose,
  subscriptionUrl,
  username,
}: QRCodeDialogProps) {
  const [qrCodeSvg, setQrCodeSvg] = useState<string | null>(null);
  const qrCodeRef = useRef<HTMLDivElement>(null);

  // Генерация QR-кода при открытии диалога
  useEffect(() => {
    if (isOpen && subscriptionUrl) {
      import('qrcode').then((QRCode) => {
        QRCode.toString(subscriptionUrl, {
          type: 'svg',
          margin: 1,
          errorCorrectionLevel: 'H',
        }, (err, svg) => {
          if (err) {
            console.error('Ошибка при генерации QR-кода:', err);
            toast.error('Не удалось сгенерировать QR-код');
            return;
          }
          setQrCodeSvg(svg);
        });
      }).catch(err => {
        console.error('Ошибка при импорте библиотеки QR-кода:', err);
        toast.error('Не удалось загрузить генератор QR-кода');
      });
    }
  }, [isOpen, subscriptionUrl]);

  // Копирование ссылки в буфер обмена
  const copyToClipboard = () => {
    navigator.clipboard.writeText(subscriptionUrl)
      .then(() => toast.success('Ссылка скопирована в буфер обмена'))
      .catch(() => toast.error('Не удалось скопировать ссылку'));
  };

  // Скачивание QR-кода как изображение
  const downloadQRCode = () => {
    if (!qrCodeRef.current) return;

    // Создаем SVG Data URL
    const svgBlob = new Blob([qrCodeSvg || ''], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(svgBlob);
    
    // Создаем временную ссылку для скачивания
    const link = document.createElement('a');
    link.href = url;
    link.download = `qmvpn-${username}-qrcode.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Освобождаем URL
    setTimeout(() => URL.revokeObjectURL(url), 100);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>QR-код подписки</DialogTitle>
          <DialogDescription>
            Отсканируйте QR-код для настройки VPN на вашем устройстве.
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex flex-col items-center justify-center space-y-4">
          {qrCodeSvg ? (
            <div 
              ref={qrCodeRef}
              className="bg-white p-4 rounded-lg" 
              dangerouslySetInnerHTML={{ __html: qrCodeSvg }}
            />
          ) : (
            <div className="w-64 h-64 bg-muted flex items-center justify-center rounded-lg">
              <QrCode className="h-12 w-12 text-muted-foreground animate-pulse" />
            </div>
          )}
          
          <div className="flex space-x-2">
            <Button variant="outline" size="sm" onClick={copyToClipboard}>
              <Copy className="mr-2 h-4 w-4" />
              Копировать ссылку
            </Button>
            <Button variant="outline" size="sm" onClick={downloadQRCode}>
              <Download className="mr-2 h-4 w-4" />
              Скачать QR-код
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}