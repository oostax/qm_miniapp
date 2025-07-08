'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Copy, Download } from 'lucide-react';
import { toast } from 'sonner';

interface QRCodeDialogProps {
  isOpen: boolean;
  onClose: () => void;
  subscriptionUrl: string;
  username: string | undefined;
}

export function QRCodeDialog({ isOpen, onClose, subscriptionUrl, username }: QRCodeDialogProps) {
  const [qrCodeSvg, setQrCodeSvg] = useState<string>('');

  useEffect(() => {
    if (isOpen && subscriptionUrl) {
      // Динамический импорт QRCode библиотеки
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
        console.error('Ошибка при загрузке библиотеки QRCode:', err);
        toast.error('Не удалось загрузить генератор QR-кодов');
      });
    }
  }, [isOpen, subscriptionUrl]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(subscriptionUrl)
      .then(() => toast.success('Ссылка скопирована в буфер обмена'))
      .catch(() => toast.error('Не удалось скопировать ссылку'));
  };

  const handleDownloadQR = () => {
    if (!qrCodeSvg) return;

    const blob = new Blob([qrCodeSvg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `qrcode-${username || 'subscription'}.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('QR-код сохранен');
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>QR-код для подключения</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col items-center justify-center space-y-4 p-4">
          {qrCodeSvg ? (
            <div 
              className="bg-white p-4 rounded-lg" 
              dangerouslySetInnerHTML={{ __html: qrCodeSvg }}
            />
          ) : (
            <div className="h-64 w-64 bg-muted rounded-lg flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          )}
          
          <div className="text-xs text-muted-foreground break-all max-w-full overflow-hidden">
            {subscriptionUrl}
          </div>
          
          <div className="flex space-x-2 w-full">
            <Button 
              variant="outline" 
              className="flex-1" 
              onClick={handleCopyLink}
            >
              <Copy className="h-4 w-4 mr-2" />
              Копировать
            </Button>
            <Button 
              variant="outline" 
              className="flex-1" 
              onClick={handleDownloadQR}
              disabled={!qrCodeSvg}
            >
              <Download className="h-4 w-4 mr-2" />
              Скачать
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
