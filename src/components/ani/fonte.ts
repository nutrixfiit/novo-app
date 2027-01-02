import localFont from "next/font/local";

/** Archivo (licença OFL), recortada: latim, pesos 400 a 700, larguras 100 a 125. Um só arquivo para a página toda. */
export const archivo = localFont({
  src: "./fontes/archivo.woff2",
  variable: "--fonte-ani",
  weight: "400 700",
  declarations: [{ prop: "font-stretch", value: "100% 125%" }],
  display: "swap",
  adjustFontFallback: "Arial",
});
