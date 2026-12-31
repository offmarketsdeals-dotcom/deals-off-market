// Same segment rules as the server's utils/sms-credits.util.js (creditsFor): keep them in step.
const GSM = '@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !"#¤%&\'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà';
const GSM_DOUBLE = '^{}\\[~]|€';

export const creditsFor = (text) => {
  let length = 0;
  for (const ch of String(text || '')) {
    if (GSM.includes(ch)) length += 1;
    else if (GSM_DOUBLE.includes(ch)) length += 2;
    else {
      const units = String(text).length; // UCS-2
      return units <= 70 ? 1 : Math.ceil(units / 67);
    }
  }
  return length <= 160 ? 1 : Math.ceil(length / 153);
};

// The text as the server sends a seller's direct message (utils/outreach.util.js).
export const directSmsText = (sellerName, propertyTitle, message) => {
  const sender = String(sellerName || 'A seller').slice(0, 60);
  const about = propertyTitle ? String(propertyTitle).slice(0, 80) : null;
  return `${sender} on DealsOffMarket${about ? ` about ${about}` : ''}: ${String(message || '').trim()} Reply STOP to opt out.`;
};
