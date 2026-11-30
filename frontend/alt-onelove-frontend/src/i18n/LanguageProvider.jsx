import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  I18nContext,
  DICTIONARIES,
  LANG_STORAGE_KEY,
  getLanguage,
  readStoredLang,
  translate,
  translateCarriage,
  translateCity,
  translateServer,
} from './context';

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(readStoredLang);

  // Смена языка без перезагрузки страницы
  const setLang = useCallback((code) => {
    if (!DICTIONARIES[code]) return;
    localStorage.setItem(LANG_STORAGE_KEY, code);
    setLangState(code);
  }, []);

  // Язык документа (для скринридеров и переносов) и синхронизация с другой вкладкой
  useEffect(() => {
    document.documentElement.lang = lang === 'kz' ? 'kk' : lang;
  }, [lang]);

  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === LANG_STORAGE_KEY) setLangState(readStoredLang());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const value = useMemo(() => {
    const { locale, langKey } = getLanguage(lang);
    return {
      lang,
      setLang,
      locale,
      langKey,
      t: (key, vars) => translate(lang, key, vars),
      ts: (message) => translateServer(lang, message),
      tc: (name) => translateCity(lang, name),
      tcar: (type) => translateCarriage(lang, type),
    };
  }, [lang, setLang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}