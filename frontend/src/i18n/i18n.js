import translations from './translations';

const getSavedLang = () => {
  return localStorage.getItem('iraha_lang') || 'fr';
};

const setSavedLang = (lang) => {
  localStorage.setItem('iraha_lang', lang);
};

let currentLang = getSavedLang();

const t = (key, params = {}) => {
  const keys = key.split('.');
  let value = translations[currentLang];
  for (const k of keys) {
    if (value) value = value[k];
  }
  if (!value) {
    let fallback = translations['en'];
    for (const k of keys) {
      if (fallback) fallback = fallback[k];
    }
    value = fallback || key;
  }
  if (params && typeof value === 'string') {
    Object.entries(params).forEach(([k, v]) => {
      value = value.replace(`{${k}}`, v);
    });
  }
  return value || key;
};

const changeLang = (lang) => {
  if (translations[lang]) {
    currentLang = lang;
    setSavedLang(lang);
    document.documentElement.lang = lang === 'ar' ? 'ar' : lang === 'fr' ? 'fr' : 'en';
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    window.dispatchEvent(new Event('languagechange'));
  }
};

const getCurrentLang = () => currentLang;

changeLang(currentLang);

export { t, changeLang, getCurrentLang };
