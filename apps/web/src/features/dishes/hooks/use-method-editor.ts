import { useState, type KeyboardEvent, type RefObject } from 'react';
import { flushSync } from 'react-dom';
import { useI18n } from '@/shared/i18n/use-i18n';
import { parseDuration } from '@mangia/contracts/dishes';
import { continueSteps, insertStep, toSteps, withWait, type MethodEdit } from '../model/method-editing';
import { useMethodPhotos } from './use-method-photos';

type Textarea = RefObject<HTMLTextAreaElement | null>;

/** What the method's toolbar does to its text: steps, pauses and photos, written into the text. */
export function useMethodEditor(textarea: Textarea, value: string, onChange: (text: string) => void) {
  const { lang } = useI18n();
  const [isPreview, setIsPreview] = useState(false);
  /** The pause being written, with the cursor it goes to; null when the pause field is closed. */
  const [pause, setPause] = useState<{ text: string; cursor: number } | null>(null);
  const cursor = () => textarea.current?.selectionStart ?? value.length;
  /** Puts the edit in the textarea at once, then the cursor where it says, so the next key lands there. */
  const apply = (edit: MethodEdit) => {
    flushSync(() => {
      onChange(edit.text);
    });
    textarea.current?.focus();
    textarea.current?.setSelectionRange(edit.cursor, edit.cursor);
  };
  const photos = useMethodPhotos({ value, onChange, apply, cursor });
  const pauseMinutes = pause ? parseDuration(pause.text) : null;
  const setWait = (minutes: number) => {
    if (pause) apply(withWait(value, pause.cursor, minutes, lang));
    setPause(null);
  };

  return {
    isPreview,
    showPreview: setIsPreview,
    onKeyDown: (event: KeyboardEvent<HTMLTextAreaElement>) => {
      if (event.key !== 'Enter' || event.shiftKey || event.altKey || event.metaKey || event.ctrlKey) return;
      if (event.nativeEvent.isComposing) return;
      const edit = continueSteps(value, cursor());
      if (!edit) return;
      event.preventDefault();
      apply(edit);
    },
    newStep: () => {
      apply(insertStep(value, cursor()));
    },
    numberSteps: () => {
      apply(toSteps(value));
    },
    pause: pause && {
      text: pause.text,
      isValid: pauseMinutes !== null && pauseMinutes > 0,
      change: (text: string) => {
        setPause({ ...pause, text });
      },
      add: () => {
        if (pauseMinutes !== null && pauseMinutes > 0) setWait(pauseMinutes);
      },
      remove: () => {
        setWait(0);
      },
      close: () => {
        setPause(null);
      },
    },
    openPause: () => {
      setPause({ text: '', cursor: cursor() });
    },
    photos,
  };
}

export type MethodEditorState = ReturnType<typeof useMethodEditor>;
