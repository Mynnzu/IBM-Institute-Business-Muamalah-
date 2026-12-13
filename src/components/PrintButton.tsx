import { Printer } from 'lucide-react';

interface PrintButtonProps {
  label?: string;
  className?: string;
}

export function PrintButton({ label = 'Print specification', className = '' }: PrintButtonProps) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className={`inline-flex items-center gap-2 border border-[#242F41]/25 hover:border-[#8A6D1D] bg-white hover:bg-[#F8FAFC] text-[#242F41] font-medium text-sm px-4 py-2.5 rounded-[4px] transition-colors duration-150 whitespace-nowrap ${className}`}
    >
      <Printer className="h-4 w-4 shrink-0 text-[#8A6D1D]" aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}
