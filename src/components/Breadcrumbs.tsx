import { ChevronRight } from 'lucide-react';
import { getBreadcrumbsForRoute } from '../lib/filters';
import { Link, useRouter } from '../lib/router';

export function Breadcrumbs() {
  const { route } = useRouter();
  const items = getBreadcrumbsForRoute(route);

  if (items.length === 0) {
    return null;
  }

  return (
    <div className="border-b border-[#CBD5E1] bg-[#F5F6F7]/80 print:hidden">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-2.5">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-[#242F41]/75">
            {items.map((item, index) => {
              const isLast = index === items.length - 1;
              return (
                <li
                  key={`${item.label}-${index}`}
                  className="inline-flex items-center gap-2 min-w-0"
                >
                  {index > 0 && (
                    <ChevronRight
                      className="h-3.5 w-3.5 text-[#242F41]/40 shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  {isLast || !item.path ? (
                    <span
                      aria-current={isLast ? 'page' : undefined}
                      className="font-semibold text-[#242F41] break-words"
                    >
                      {item.label}
                    </span>
                  ) : (
                    <Link
                      to={item.path}
                      className="text-[#3F6B80] hover:text-[#242F41] underline decoration-transparent hover:decoration-current underline-offset-4 transition-colors duration-150 whitespace-nowrap shrink-0"
                    >
                      {item.label}
                    </Link>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
      </div>
    </div>
  );
}
