import { Play } from 'lucide-react';

export function SampleTag({ dark = false }: { dark?: boolean }) {
  return (
    <span
      className={`inline-block rounded-[2px] border px-1.5 py-0.5 text-[11px] font-medium tracking-wide uppercase whitespace-nowrap shrink-0 ${
        dark
          ? 'border-[#BE9A87] text-[#BE9A87]'
          : 'border-[#BE9A87] text-[#242F41] bg-[#E2E6E8]/40'
      }`}
    >
      Sample
    </span>
  );
}

interface MediaPlaceholderProps {
  label: string;
  aspect?: '16/9' | '4/3' | '3/2';
  variant?: 'photo' | 'video';
}

export function MediaPlaceholder({
  label,
  aspect = '16/9',
  variant = 'photo',
}: MediaPlaceholderProps) {
  const aspectClass =
    aspect === '16/9' ? 'aspect-video' : aspect === '4/3' ? 'aspect-[4/3]' : 'aspect-[3/2]';

  return (
    <div
      className={`${aspectClass} w-full border border-[#E2E6E8] bg-[#F5F6F7] rounded-[4px] flex flex-col items-start justify-between p-5`}
      role="img"
      aria-label={label}
    >
      <div className="flex w-full items-center justify-between border-b border-[#E2E6E8] pb-3">
        <span className="text-xs font-semibold tracking-wider uppercase text-[#5D4F8A]">
          {variant === 'video' ? 'YouTube placeholder' : 'Visual placeholder'}
        </span>
        {variant === 'video' && (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#242F41]">
            <Play className="h-3.5 w-3.5 text-[#242F41]" aria-hidden="true" />
            Video frame
          </span>
        )}
      </div>
      <div className="my-auto py-4">
        <p className="font-serif text-lg font-medium text-[#242F41] leading-snug">{label}</p>
      </div>
      <div className="w-full border-t border-[#E2E6E8] pt-2.5 flex items-center justify-between text-xs text-[#242F41]/75">
        <span>Fixed {aspect} ratio</span>
        <span>No external stock imagery</span>
      </div>
    </div>
  );
}
