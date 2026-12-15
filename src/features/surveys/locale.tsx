import { createContext, useContext, type ReactNode } from "react";
import { EN_MESSAGES, ZH_TW_MESSAGES, type LocaleDictionary } from "../../i18n/messages";

export type Locale = "en" | "zh-TW";

interface LocaleContextValue {
  locale: Locale;
  t: LocaleDictionary;
}

const LocaleContext = createContext<LocaleContextValue>({
  locale: "en",
  t: EN_MESSAGES,
});

export function SurveysLocaleProvider({
  locale,
  children,
}: {
  locale: Locale;
  children: ReactNode;
}) {
  const dict = locale === "zh-TW" ? ZH_TW_MESSAGES : EN_MESSAGES;
  return <LocaleContext.Provider value={{ locale, t: dict }}>{children}</LocaleContext.Provider>;
}

export function useLocale(): LocaleContextValue {
  return useContext(LocaleContext);
}
