/** Crops one movement out of the 2x2 photo sheet; shows an icon for exercises without a photo. */
import { Dumbbell } from 'lucide-react';
import { cn } from '../ui/cn';

const CROPS: Record<string, string> = {
  squat: 'bg-left-top',
  lunge: 'bg-right-top',
  pushup: 'bg-left-bottom',
  plank: 'bg-right-bottom',
};

export function ExercisePhoto({ exerciseId, className }: { exerciseId: string; className?: string }) {
  const crop = CROPS[exerciseId];
  return (
    <div aria-hidden className={cn('relative grid place-items-center overflow-hidden bg-rule', className)}>
      {crop ? (
        <div className={cn('absolute left-0 top-1/2 aspect-square w-full min-w-full -translate-y-1/2 bg-[url(/training.webp)] bg-size-[200%_200%]', crop)} />
      ) : (
        <Dumbbell className="size-8 text-dim" />
      )}
    </div>
  );
}
