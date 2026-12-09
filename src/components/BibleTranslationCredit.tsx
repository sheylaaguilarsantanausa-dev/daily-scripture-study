import { useProfile } from '@/hooks/useProfile';

export default function BibleTranslationCredit() {
  const { language } = useProfile();
  if (language !== 'pt') return null;
  return (
    <footer className="border-t bg-background px-4 py-6 text-center text-xs text-muted-foreground">
      <p>
        <a className="underline" href="https://sites.google.com/site/biblialivre/" target="_blank" rel="noreferrer">Bíblia Livre (Textus Receptus, fevereiro de 2018)</a>
        {' — © 2018 Diego Santos, Mario Sérgio e Marco Teles. '}
        <a className="underline" href="https://creativecommons.org/licenses/by/3.0/br/" target="_blank" rel="noreferrer">CC BY 3.0 Brasil</a>.
      </p>
      <p className="mt-1">Texto fornecido por <a className="underline" href="https://bible-api.com/" target="_blank" rel="noreferrer">bible-api.com</a>; conteúdo dos versículos sem alterações.</p>
    </footer>
  );
}