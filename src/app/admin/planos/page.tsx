import Link from "next/link";
import { notFound } from "next/navigation";
import "@/components/ani/ani.css";
import { archivo } from "@/components/ani/fonte";
import Marca from "@/components/ani/Marca";
import { buscarOfertas } from "@/lib/ofertas/buscar";
import { ehAdmin } from "./actions";
import Formulario from "./Formulario";

export const metadata = { title: "Planos e preços | NutriX", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminPlanos() {
  if (!(await ehAdmin())) notFound();
  const ofertas = await buscarOfertas({ todas: true });
  return (
    <main className={`ani ani-simples ${archivo.variable}`}>
      <Link href="/" aria-label="NutriX, página inicial"><Marca /></Link>
      <h1>Planos e preços</h1>
      <p className="ani-lead">O que você salvar aqui vale para a página de vendas e para a cobrança de novas assinaturas. Quem já assina continua com o valor que contratou.</p>
      <div className="ani-forms">
        {ofertas.map((o) => <Formulario key={o.id} oferta={o} />)}
      </div>
    </main>
  );
}
