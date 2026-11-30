// Форматирование дат и длительности по языку сайта (через Intl, без своих списков месяцев и дней недели)

const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);
const pad = (n) => String(n).padStart(2, '0');

// «Ноябрь», «Қараша», «November»
export const monthName = (locale, monthIndex) =>
  capitalize(new Intl.DateTimeFormat(locale, { month: 'long' }).format(new Date(2024, monthIndex, 1)));

// Дни недели с понедельника: ['пн', 'вт', ...]
export const weekdaysShort = (locale) =>
  Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(new Date(2024, 0, 1 + i)));

export const weekdayShort = (locale, date) => new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(date);

// «вс 18.10»
export const dayAndDate = (locale, date) => `${weekdayShort(locale, date)} ${pad(date.getDate())}.${pad(date.getMonth() + 1)}`;

// «18 окт.»
export const dayShortMonth = (locale, date) => new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' }).format(date);

// Длительность из текста сервера «40ч 40м» в «40 h 40 m» / «40 сағ 40 мин»
export const formatDuration = (text, hoursLabel, minutesLabel) => {
  if (!text) return '';
  const hours = text.match(/(\d+)\s*ч/);
  const minutes = text.match(/(\d+)\s*м/);
  return [hours && `${hours[1]} ${hoursLabel}`, minutes && `${minutes[1]} ${minutesLabel}`].filter(Boolean).join(' ');
};

// Date -> «2026-11-24»
export const isoDate = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

// «2026-11-24» -> Date (при ошибке в строке берётся сегодняшний день, чтобы страница не падала)
export const parseIsoDate = (iso) => {
  const [year, month, day] = String(iso).split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return Number.isNaN(date.getTime()) ? new Date() : date;
};