import { useState } from 'react';

export function useGuestOrderFlow() {
  const [picked, setPicked] = useState<number[]>([]);
  const [isReviewing, setIsReviewing] = useState(false);
  const [thankedName, setThankedName] = useState<string | null>(null);

  const remove = (dishId: number) => {
    const next = picked.filter((id) => id !== dishId);
    setPicked(next);
    if (next.length === 0) setIsReviewing(false);
  };

  return {
    picked,
    isReviewing,
    thankedName,
    toggle: (dishId: number) => {
      if (picked.includes(dishId)) remove(dishId);
      else setPicked([...picked, dishId]);
    },
    remove,
    startReview: () => {
      setIsReviewing(true);
    },
    stopReview: () => {
      setIsReviewing(false);
    },
    finish: (guestName: string) => {
      setIsReviewing(false);
      setThankedName(guestName);
    },
    orderAgain: () => {
      setThankedName(null);
      setPicked([]);
    },
  };
}
