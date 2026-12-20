export const ANSWER_MIN_LENGTH = 2;
export const ANSWER_MAX_LENGTH = 1000;
// * no real word is this long; catches keyboard mashing like "ываываыва..."
const MAX_WORD_LENGTH = 40;

// * shared by the form and the BFF so both reject the same input with the same message
export function validateAnswer(raw: string): string | null {
  const answer = raw.trim();
  if (!answer) return "Введите ответ";
  if (answer.length < ANSWER_MIN_LENGTH) return `Ответ слишком короткий, нужно хотя бы ${ANSWER_MIN_LENGTH} символа`;
  if (answer.length > ANSWER_MAX_LENGTH) return `Ответ не длиннее ${ANSWER_MAX_LENGTH} символов`;
  if (!/[\p{L}\p{N}]/u.test(answer)) return "Ответ должен содержать текст";
  if (answer.split(/\s+/).some((word) => word.length > MAX_WORD_LENGTH))
    return "Похоже на случайный набор символов, проверьте ответ";
  return null;
}
