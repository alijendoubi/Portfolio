import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  locales: ['en', 'it', 'fr'],
  defaultLocale: 'en',
  localePrefix: 'as-needed',
  // pageMeta already supplies the complete set on the canonical domain.
  alternateLinks: false,
});
export type Locale = (typeof routing.locales)[number];
