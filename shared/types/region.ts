// Rough travel regions. We only use these to make a first-pass estimate of
// long-haul travel cost, which is later replaced by real flight/quotes APIs.
export type Region =
  | 'oceania'
  | 'southeast-asia'
  | 'east-asia'
  | 'south-asia'
  | 'middle-east'
  | 'europe'
  | 'north-america'
  | 'south-america'
  | 'africa'
  | 'unknown';
