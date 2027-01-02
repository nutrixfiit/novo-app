/** Foto em AVIF com reserva em WebP, em dois tamanhos (arquivos em public/landing). */
export default function Foto({ src, alt, sizes, paralaxe }: { src: string; alt: string; sizes: string; paralaxe?: number }) {
  const conjunto = (ext: string) => `${src}-700.${ext} 700w, ${src}-1200.${ext} 1200w`;
  return (
    <picture>
      <source type="image/avif" srcSet={conjunto("avif")} sizes={sizes} />
      <img src={`${src}-700.webp`} srcSet={conjunto("webp")} sizes={sizes} alt={alt} loading="lazy" decoding="async" width={1200} height={1200} data-paralaxe={paralaxe} />
    </picture>
  );
}
