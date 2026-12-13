import {
  FAQ_CATEGORIES,
  type FaqCategory,
  type FaqCategoryFilter,
  type FaqItem,
} from '../data/faqData';

/**
 * Filters FAQ items by topic category and multi-token keyword query across
 * question, answer, key points, and category label.
 */
export function filterFaqItems(
  items: FaqItem[],
  category: FaqCategoryFilter,
  query = ''
): FaqItem[] {
  const trimmed = query.trim().toLowerCase();
  const tokens = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];

  return items.filter((item) => {
    if (category !== 'All' && item.category !== category) {
      return false;
    }
    if (tokens.length === 0) {
      return true;
    }
    const haystack = [
      item.question,
      item.answer,
      item.category,
      ...(item.keyPoints ?? []),
    ]
      .join(' ')
      .toLowerCase();

    return tokens.every((token) => haystack.includes(token));
  });
}

/**
 * Counts FAQ items across "All" and each individual FAQ category.
 */
export function countFaqsByCategory(
  items: FaqItem[]
): Record<FaqCategoryFilter, number> {
  const counts: Record<FaqCategoryFilter, number> = {
    All: items.length,
    'Courses & Learning': 0,
    'Advisory Services': 0,
    "Mu'amalah Compliance": 0,
  };

  for (const item of items) {
    if (FAQ_CATEGORIES.includes(item.category as FaqCategory)) {
      counts[item.category] += 1;
    }
  }

  return counts;
}

/**
 * Pure accordion state transition supporting either multi-open or single-open behavior.
 */
export function toggleFaqId(
  openIds: string[],
  targetId: string,
  allowMultiple = true
): string[] {
  const isOpen = openIds.includes(targetId);
  if (isOpen) {
    return openIds.filter((id) => id !== targetId);
  }
  return allowMultiple ? [...openIds, targetId] : [targetId];
}

/**
 * Safely parses an optional `?faq=<id>` deep-link parameter from URL search strings.
 */
export function parseFaqQueryParam(
  search: string,
  items: FaqItem[]
): string | null {
  const params = new URLSearchParams(search);
  const raw = params.get('faq');
  if (!raw) return null;
  const match = items.find((item) => item.id === raw);
  return match ? match.id : null;
}
