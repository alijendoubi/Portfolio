import { useTranslations } from 'next-intl';

const AUTHORS = { bedly: 'Giuseppe Galati', vertalis: 'João Cunha' };

export default function Quote({ from }: { from: keyof typeof AUTHORS }) {
  const t = useTranslations('quotes');
  return (
    <figure className="quote">
      {/* The words stay in the language they were said in. */}
      <blockquote lang="en">“{t(from)}”</blockquote>
      <figcaption>{AUTHORS[from]}, {t(`${from}Role`)}</figcaption>
    </figure>
  );
}
