export const ANSWER_MIN_LENGTH = 2;
export const ANSWER_MAX_LENGTH = 1000;
// * no real word is this long; longer tokens get the extra mashing checks below
const MAX_WORD_LENGTH = 40;

const VOWELS = /[аеёиоуыэюяaeiouy]/giu;

// * a real URL has http(s) scheme and a dotted host; "www." gets a scheme first.
// * the raw host must be short too, otherwise "www.<mashing>" would pass
function isRealUrl(token: string): boolean {
  const rawHost = token.replace(/^[a-z]+:\/\//i, "").split(/[/?#]/)[0];
  if (rawHost.length > MAX_WORD_LENGTH) return false;
  try {
    const url = new URL(/^www\./i.test(token) ? `https://${token}` : token);
    return /^https?:$/.test(url.protocol) && url.hostname.includes(".");
  } catch {
    return false;
  }
}

// * part numbers look like "ТРОЙНИК-DN160/110-87": segments of letters/digits joined by - / . _
const isPartNumber = (token: string) => /^[\p{L}\p{N}]+(?:[-/._][\p{L}\p{N}]+)+$/u.test(token);

// * token made of one short chunk repeated ("фывапрол" x N), allowing a partial tail
const isRepeatedChunk = (token: string) => /^(.{2,8}?)\1{3,}/u.test(token);

// * only tokens over the limit are inspected, so normal words and sentences never hit this
function isMashing(token: string): boolean {
  if (token.length <= MAX_WORD_LENGTH) return false;
  if (isRealUrl(token)) return false;
  if (/(.)\1{9,}/u.test(token) || isRepeatedChunk(token)) return true;
  if (new RegExp(`\\p{L}{${MAX_WORD_LENGTH + 1},}`, "u").test(token)) return true;
  // * punctuation-separated mashing ("фыв;олдж;фыв;...") is not a part number
  if (!isPartNumber(token)) return true;
  const letters = token.match(/\p{L}/gu) ?? [];
  const vowels = token.match(VOWELS) ?? [];
  return letters.length > 0 && vowels.length / letters.length < 0.15;
}

// * shared by the form and the BFF so both reject the same input with the same message
export function validateAnswer(raw: string): string | null {
  const answer = raw.trim();
  if (!answer) return "Введите ответ";
  if (answer.length < ANSWER_MIN_LENGTH) return `Ответ слишком короткий, нужно хотя бы ${ANSWER_MIN_LENGTH} символа`;
  if (answer.length > ANSWER_MAX_LENGTH) return `Ответ не длиннее ${ANSWER_MAX_LENGTH} символов`;
  if (!/[\p{L}\p{N}]/u.test(answer)) return "Ответ должен содержать текст";
  if (answer.split(/\s+/).some(isMashing))
    return "Похоже на случайный набор символов, проверьте ответ";
  return null;
}
