/** Fundo fixo do visual cinematográfico: aurora, grade, grão e vinheta. */
export default function Fundo({ grade = true }: { grade?: boolean }) {
  return (
    <div className="nx-fundo" aria-hidden>
      <div className="nx-aurora a" />
      <div className="nx-aurora b" />
      <div className="nx-aurora c" />
      {grade && <div className="nx-grade" />}
      <div className="nx-grao" />
      <div className="nx-vinheta" />
    </div>
  );
}
