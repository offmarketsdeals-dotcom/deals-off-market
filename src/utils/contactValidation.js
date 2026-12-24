// Shared phone/email validators used by the post-property flow and any
// future contact-collection forms. Kept loose enough to accept common
// international phone formats but strict enough to reject "29" and other
// random short numbers users were submitting.

export const isValidPhone = (phone) => {
  if (!phone) return false;
  const digits = String(phone).replace(/\D/g, '');
  // E.164 allows up to 15 digits; min 7 covers shortest real-world formats
  // (US local number without area code is 7 digits; below that is junk).
  return digits.length >= 7 && digits.length <= 15;
};

// For phone boxes as the user types: digits, spaces, ( ) - . and a leading + only,
// with no more than the 15 digits a real number can have.
export const cleanPhone = (value) => {
  let digits = 0;
  return String(value || '')
    .replace(/[^\d\s()+.-]/g, '')
    .replace(/(?!^)\+/g, '')
    .replace(/\d/g, (d) => (++digits <= 15 ? d : ''))
    .slice(0, 24);
};

export const isValidEmail = (email) => {
  if (!email) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim());
};
