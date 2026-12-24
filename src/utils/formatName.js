import { cleanPhone } from './contactValidation';

// Typing-safe name capitalisation: upper-cases the first letter of every word
// ("dana imber" -> "Dana Imber") without touching the rest, so users can still
// type "DeShawn" or "McDonald". The server normalises the final value as well.
export const NAME_FIELDS = new Set(['name', 'firstName', 'lastName', 'fullName']);

export const capitalizeWords = (value) =>
  typeof value === 'string' ? value.replace(/(^|[\s\-'’])([a-zà-ɏ])/g, (_, sep, ch) => sep + ch.toUpperCase()) : value;

// The forms' shared "as you type" tidy-up: capitalises names, strips letters from phones.
export const formatNameField = (field, value) => {
  if (field === 'phone') return cleanPhone(value);
  return NAME_FIELDS.has(field) ? capitalizeWords(value) : value;
};
