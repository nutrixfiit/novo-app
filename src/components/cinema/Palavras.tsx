/**
 * Quebra um texto em palavras que entram uma a uma (animação só em CSS).
 * O degradê (className) vai num span interno: com transform no mesmo elemento,
 * o background-clip: text some.
 */
export default function Palavras({ texto, inicio = 0, className }: { texto: string; inicio?: number; className?: string }) {
  return (
    <>
      {texto.split(" ").map((p, i) => (
        <span key={i} className="nx-palavra" style={{ "--i": inicio + i } as React.CSSProperties}>
          <span className={className}>{p}</span>
          {" "}
        </span>
      ))}
    </>
  );
}
