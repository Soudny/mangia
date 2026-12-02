import { toString as qrSvg } from 'qrcode';
import { useEffect, useState } from 'react';
import { qrFileName } from '../model/share-link';

const QR_OPTIONS = { type: 'svg', margin: 2, errorCorrectionLevel: 'M', color: { dark: '#22302a', light: '#ffffff' } } as const;

function downloadSvg(svg: string, fileName: string) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(link.href);
}

export function useQrCode(url: string, menuName: string) {
  const [svg, setSvg] = useState<string | null>(null);

  useEffect(() => {
    let isCancelled = false;
    void qrSvg(url, QR_OPTIONS).then((generated) => {
      if (!isCancelled) setSvg(generated);
    });
    return () => {
      isCancelled = true;
    };
  }, [url]);

  const download = () => {
    if (svg) downloadSvg(svg, qrFileName(menuName));
  };

  return { svg, download };
}
