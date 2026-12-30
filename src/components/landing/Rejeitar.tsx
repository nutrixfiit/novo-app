"use client";

import { RotateCcw, X } from "lucide-react";
import { useState } from "react";

// Gramas equivalentes em kcal (vegetais: porção parecida), com os valores da TACO usados no app.
const PRATO: [string, number, string, number][] = [
  ["Arroz branco", 120, "Batata-doce cozida", 200],
  ["Feijão carioca", 86, "Lentilha", 70],
  ["Peito de frango grelhado", 110, "Patinho grelhado", 80],
  ["Berinjela cozida", 80, "Abobrinha cozida", 100],
  ["Tomate", 60, "Pepino", 90],
];

/** Demonstração: toque num alimento e ele sai do prato, com um equivalente no lugar. */
export default function Rejeitar() {
  const [fora, setFora] = useState<number[]>([]);
  return (
    <div className="lp-rejeitar">
      <p className="dica" aria-live="polite">
        {fora.length ? `${fora.map((i) => PRATO[i][0]).join(", ")}: fora do seu plano inteiro.` : "Toque no que você não come."}
      </p>
      <ul>
        {PRATO.map(([nome, g, novo, g2], i) => {
          const saiu = fora.includes(i);
          return (
            <li key={nome} className={saiu ? "saiu" : ""}>
              <button type="button" disabled={saiu} onClick={() => setFora((f) => [...f, i])} aria-label={`Não como ${nome}`}>
                <span>{nome}</span>
                <b>{g} g</b>
                <X aria-hidden />
              </button>
              <div aria-hidden={!saiu}>
                <span>{novo}</span>
                <b>{g2} g</b>
              </div>
            </li>
          );
        })}
      </ul>
      <button type="button" className="voltar" onClick={() => setFora([])} disabled={!fora.length}>
        <RotateCcw aria-hidden /> Começar de novo
      </button>
    </div>
  );
}
