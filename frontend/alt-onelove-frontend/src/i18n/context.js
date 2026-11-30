import { createContext, useContext } from 'react';
import ru from './ru';
import kz from './kz';
import en from './en';

// code, label (в переключателе), locale (для дат, чисел и множественного числа), langKey (суффикс полей новостей)
export const LANGUAGES = [
  { code: 'ru', label: 'RUS', locale: 'ru-RU', langKey: 'rus' },
  { code: 'kz', label: 'KAZ', locale: 'kk-KZ', langKey: 'kaz' },
  { code: 'en', label: 'ENG', locale: 'en-GB', langKey: 'eng' },
];

export const DICTIONARIES = { ru, kz, en };
export const LANG_STORAGE_KEY = 'selected_lang';

export const I18nContext = createContext(null);

export const getLanguage = (code) => LANGUAGES.find((l) => l.code === code) || LANGUAGES[0];

export const readStoredLang = () => {
  const code = localStorage.getItem(LANG_STORAGE_KEY);
  return DICTIONARIES[code] ? code : 'ru';
};

// Перевод по ключу. Нет перевода на языке, берём русский, нет и его, показываем сам ключ.
// Значение-объект {one, few, many, other} это формы множественного числа, выбирается по vars.count.
export function translate(lang, key, vars = {}) {
  const entry = DICTIONARIES[lang]?.[key] ?? ru[key];
  if (entry === undefined) return key;

  let text = entry;
  if (typeof entry === 'object') {
    const rule = new Intl.PluralRules(getLanguage(lang).locale).select(vars.count ?? 0);
    text = entry[rule] ?? entry.other;
  }
  return text.replace(/\{(\w+)\}/g, (match, name) => (name in vars ? String(vars[name]) : match));
}

// Перевод сообщения, которое прислал сервер (он пишет по-русски). Неизвестное сообщение остаётся как есть.
export function translateServer(lang, message) {
  if (typeof message !== 'string') return message;
  return DICTIONARIES[lang]?.[`server:${message}`] ?? message;
}

// Название города для показа. На сайте и в базе города хранятся по-русски, неизвестный город остаётся как есть.
export function translateCity(lang, name) {
  return DICTIONARIES[lang]?.[`city:${name}`] ?? name;
}

// Тип вагона хранится в базе по-русски («Купе», «Плацкарт»); для показа переводится
export function translateCarriage(lang, type) {
  const key = type === 'Купе' ? 'carriage.coupe' : type === 'Плацкарт' ? 'carriage.platskart' : null;
  return key ? translate(lang, key) : type;
}

export const useI18n = () => useContext(I18nContext);