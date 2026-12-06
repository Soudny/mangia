import { useState } from 'react';

const COPIED_MS = 2000;

export function useCopyLink(url: string) {
  const [isCopied, setIsCopied] = useState(false);

  const copy = () => {
    navigator.clipboard.writeText(url).then(
      () => {
        setIsCopied(true);
        setTimeout(() => {
          setIsCopied(false);
        }, COPIED_MS);
      },
      () => {
        setIsCopied(false);
      },
    );
  };

  return { isCopied, copy };
}
