import type { MethodStep } from '../model/instruction-steps';
import { StepWait } from './step-wait';

type Props = { step: MethodStep };

/** A step's text and its wait. */
export function StepBody({ step }: Props) {
  return (
    <>
      <p className="max-w-prose leading-relaxed">{step.text}</p>
      <StepWait minutes={step.waitMinutes} />
    </>
  );
}
