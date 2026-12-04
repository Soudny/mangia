import { useRef, type ReactNode } from 'react';
import { UPLOAD_IMAGE_TYPES } from '@mangia/contracts/images';

type Props = { onFile: (file: File) => void; isBusy?: boolean; className?: string; children: ReactNode };

/** A button that picks a photo from the device, or takes one with the camera on a phone. */
export function PhotoButton({ onFile, isBusy = false, className = 'btn-secondary', children }: Props) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <button
        type="button"
        className={className}
        disabled={isBusy}
        onClick={() => {
          input.current?.click();
        }}
      >
        {children}
      </button>
      <input
        ref={input}
        type="file"
        accept={UPLOAD_IMAGE_TYPES.join(',')}
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (file) onFile(file);
        }}
      />
    </>
  );
}
