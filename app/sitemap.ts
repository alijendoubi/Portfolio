import type { MetadataRoute } from 'next';
import { PROJECTS } from '@/content/projects';
import { SITE_URL } from '@/content/site';
import { routing } from '@/i18n/routing';
import { languagesOf } from '@/lib/meta';

const PATHS = ['/', '/hire', '/services', '/founder', '/craft', ...PROJECTS.map((p) => `/work/${p.slug}`)];

export default function sitemap(): MetadataRoute.Sitemap {
  return PATHS.flatMap((href) => {
    const languages = Object.fromEntries(Object.entries(languagesOf(href)).map(([l, path]) => [l, new URL(path, SITE_URL).href]));
    return routing.locales.map((l) => ({ url: languages[l], alternates: { languages } }));
  });
}
