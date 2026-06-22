export const PRODUCT_STATUS = {
  LIVE: 'live',
  PENDING_REVIEW: 'pending_review',
  INACTIVE: 'inactive',
};

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
];

export const LOG_ACTIONS = [
  'product_added',
  'duplicate_flagged',
  'product_updated',
  'parse_error',
  'category_unmatched',
];

export const DUPLICATE_ACTIONS = ['merge', 'keep_both', 'delete'];

export const REVIEW_REASON_LABELS = {
  duplicate: 'Duplicate',
  image_failed: 'Image failed',
  category_unmatched: 'Category unmatched',
  multiple: 'Multiple reasons',
};
