/**
 * Merender teks narasi multi-paragraf (dipisahkan baris baru) menjadi beberapa <p>
 * dengan perataan rata kiri-kanan (text-justify) dan indentasi tab di awal setiap paragraf.
 */
export function JustifiedParagraphs({
  text,
  className = '',
  gapClassName = 'space-y-3',
}: {
  text: string;
  className?: string;
  gapClassName?: string;
}) {
  const paragraphs = String(text || '')
    .split(/\r?\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  if (paragraphs.length === 0) return null;

  return (
    <div className={gapClassName}>
      {paragraphs.map((paragraph, index) => (
        <p key={index} className={`text-justify indent-8 ${className}`}>
          {paragraph}
        </p>
      ))}
    </div>
  );
}
