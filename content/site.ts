// Links and numbers used across the site. Text lives in messages/.
export const SITE_URL = 'https://portfolio-khaki-beta-2pbg4sne0e.vercel.app';
export const NAME = 'Ali Jendoubi';
export const EMAIL = 'alijendoubi070@gmail.com';
export const CV = '/cv/Ali_Jendoubi_CV.pdf';

export const LINKS = {
  linkedin: 'https://www.linkedin.com/in/ali-jendoubi-ab66b2213',
  github: 'https://github.com/alijendoubi',
  code: 'https://github.com/alijendoubi/Portfolio',
};

/** The studio's site speaks the same three languages. */
export const studioUrl = (locale: string) => `https://www.autoflowos.com/${locale}`;

/** Published on autoflowos.com, in euros, excluding VAT. Checked on 26 December 2026. */
export const PRICES = {
  site: 500,
  multilingual: 750,
  app: 1500,
  rentalSetup: 1800,
  rentalMonthly: 600,
  content: 500,
};

/** Measured on a production build with an Intel Iris Xe laptop. Shown on /craft. Measure again after changing the scene. */
export const MEASURED = {
  date: '2026-12-26', width: 1440, height: 900,
  fps: 57, fpsLow: 60, draws: 41, triangles: 107462, models: 0, script: 455, scriptPlain: 171,
};
export const TOOLS = ['Next.js', 'React', 'TypeScript', 'three.js', 'React Three Fiber', 'Tailwind CSS', 'next-intl', 'Vitest', 'Playwright'];
