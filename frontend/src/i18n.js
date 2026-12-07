import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import en from "./locales/en.json";
import kn from "./locales/kn.json";
import hi from "./locales/hi.json";
import ml from "./locales/ml.json";
import ta from "./locales/ta.json";
import te from "./locales/te.json";

const supportedLanguages = ["en", "kn", "hi", "ml", "ta", "te"];

// Get previously selected language
const savedLanguage = localStorage.getItem("e-rescue-language");

// Detect browser language
const browserLanguage = navigator.language?.slice(0, 2);

// Select initial language
const initialLanguage =
  savedLanguage && supportedLanguages.includes(savedLanguage)
    ? savedLanguage
    : supportedLanguages.includes(browserLanguage)
    ? browserLanguage
    : "en";

// Initialize translations
i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    kn: { translation: kn },
    hi: { translation: hi },
    ml: { translation: ml },
    ta: { translation: ta },
    te: { translation: te }
  },

  lng: initialLanguage,
  fallbackLng: "en",
  supportedLngs: supportedLanguages,

  interpolation: {
    escapeValue: false
  },

  react: {
    useSuspense: false
  }
});

// Update browser language and save selection
const updateLanguageSettings = (language) => {
  document.documentElement.lang = language;

  localStorage.setItem("e-rescue-language", language);
};

// Set initial HTML language
updateLanguageSettings(initialLanguage);

// Update whenever user changes language
i18n.on("languageChanged", (language) => {
  updateLanguageSettings(language);
});

export default i18n;