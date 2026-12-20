const rub = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
});

// * money travels in kopecks (integers) to avoid float errors
export function formatKopecks(kopecks: number) {
  return rub.format(kopecks / 100);
}
