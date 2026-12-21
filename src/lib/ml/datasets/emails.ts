/**
 * Running example for naive Bayes: 20 short training emails, labeled spam or normal ("ham").
 * Hand-made. A few spammy words (free, gift, now) also appear in normal email on purpose.
 */

export type Email = { text: string; spam: boolean }

export const EMAILS: Email[] = [
  { text: 'Win a free prize now', spam: true },
  { text: 'Free money, click now', spam: true },
  { text: 'Claim your free gift card', spam: true },
  { text: 'You win cash prize, click here', spam: true },
  { text: 'Cheap meds, free shipping', spam: true },
  { text: 'Urgent: claim your money now', spam: true },
  { text: 'Click here to win free cash', spam: true },
  { text: 'Limited offer: free gift now', spam: true },
  { text: 'Meeting moved to Monday', spam: false },
  { text: 'Lunch tomorrow at noon?', spam: false },
  { text: 'Can you send the report?', spam: false },
  { text: 'Free for lunch on Friday?', spam: false },
  { text: 'Here is the project report', spam: false },
  { text: 'See you at the meeting', spam: false },
  { text: 'Thanks for the gift!', spam: false },
  { text: 'Call me when you are free', spam: false },
  { text: 'The report is due Monday', spam: false },
  { text: 'Dinner at my place now?', spam: false },
  { text: 'Photos from the trip', spam: false },
  { text: 'Can we move our call?', spam: false },
]

/** Tiny common words we skip, so the word table stays readable. */
export const STOP_WORDS = new Set([
  'a', 'an', 'the', 'to', 'at', 'for', 'on', 'is', 'are', 'am', 'can', 'we', 'our', 'my', 'me', 'you', 'your',
  'from', 'of', 'and', 'or', 'in', 'it', 'i', 'when',
])
