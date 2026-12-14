"""Gera a migração SQL com a base TACO (4ª ed., NEPA/UNICAMP 2011).

Uso: python3 -I scripts/gerar_seed_taco.py caminho/taco4.json > supabase/migrations/20261214000002_taco.sql
Fonte do JSON: https://github.com/IgorFZ/taco-br (data/taco4.json, extraído do PDF oficial).
Valores por 100 g de parte comestível. Campos ausentes na TACO (NA/Tr) viram 0 nos macros e o
alimento sem energia fica fora do gerador (ativo_no_plano = false).
"""
import json
import re
import sys
import unicodedata


def norm(s: str) -> str:
    s = unicodedata.normalize("NFD", s).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", " ", s).strip()


def tem(desc: str, *palavras: str) -> bool:
    d = norm(desc)
    return any(re.search(r"\b" + p + r"\b", d) for p in palavras)


def tags_de(a: dict) -> list[str]:
    g, d = a["grupo"], a["descricao"]
    t = set()
    if g == "Carnes e derivados":
        t |= {"carne", "origem_animal"}
    if tem(d, "camarao", "caranguejo", "lagosta", "marisco", "mexilhao", "ostra", "polvo", "lula", "siri", "sururu", "vatapa", "acaraje"):
        t |= {"frutos_do_mar", "origem_animal"}
    elif g == "Pescados e frutos do mar" or tem(d, "peixe", "bacalhau", "sardinha", "atum", "salmao", "tilapia", "merluza", "pescada", "corvina", "cacao", "manjuba", "pintado", "tucunare", "dourada", "lambari", "piramutaba", "porquinho", "corimba", "corimbata", "pescadinha", "anchova", "abadejo", "badejo", "cacao", "namorado", "pacu", "tambaqui", "surubim", "tainha", "robalo"):
        t |= {"peixe", "origem_animal"}
    if tem(d, "carne", "frango", "galinha", "boi", "porco", "suino", "peru", "bife", "picadinho", "feijoada", "strogonoff", "estrogonofe", "almondega", "kibe", "quibe", "charque", "cupim", "acem", "alcatra", "costela", "fraldinha", "patinho", "lagarto", "maminha", "musculo", "picanha", "file", "figado", "lombo", "pernil", "linguica", "salsicha", "presunto", "mortadela", "salame", "bacon", "toucinho", "hamburguer", "cordeiro", "carneiro", "coelho", "chester", "coracao", "moela", "bucho", "dobradinha", "lingua", "rabada", "mocoto"):
        if "peixe" not in t and "frutos_do_mar" not in t and not tem(d, "ovo"):
            t |= {"carne", "origem_animal"}
    if g == "Leite e derivados" or tem(d, "leite", "queijo", "manteiga", "iogurte", "requeijao", "creme de leite", "nata", "ricota", "bechamel", "chantilly"):
        if not tem(d, "leite de coco", "leite de soja", "leite de amendoas", "leite de castanha", "couve manteiga", "tofu"):
            t |= {"lactose", "leite", "origem_animal"}
    if g == "Ovos e derivados" or tem(d, "ovo", "ovos", "omelete", "maionese", "quindim", "pudim", "pao de queijo"):
        t |= {"ovo", "origem_animal"}
    if tem(d, "mel", "gelatina", "maria mole", "bacon", "toucinho", "banha", "salsicha", "linguica", "presunto", "mortadela", "salame", "hamburguer"):
        t.add("origem_animal")
    if tem(d, "trigo", "pao", "paes", "macarrao", "biscoito", "bolo", "torrada pao", "centeio", "cevada", "malte",
           "pizza", "lasanha", "esfiha", "coxinha", "pastel", "empada", "quibe", "cuscuz de trigo", "bisnaguinha", "cerveja", "panetone", "croissant", "rosca", "macarrao molho"):
        if not tem(d, "pao de queijo", "fruta pao", "polvilho"):
            t.add("gluten")
    if tem(d, "aveia"):
        t.add("aveia")  # sem glúten por natureza, mas com risco de contaminação cruzada
    if tem(d, "amendoim", "pacoca", "pe de moleque"):
        t.add("amendoim")
    if g == "Nozes e sementes" or tem(d, "castanha", "noz", "nozes", "amendoa", "avela", "macadamia", "pistache"):
        if not tem(d, "amendoim"):
            t.add("castanhas")
    if tem(d, "soja", "tofu", "missô", "shoyu"):
        t.add("soja")
    if g == "Bebidas (alcoólicas e não alcoólicas)" and tem(d, "aguardente", "cerveja", "vinho", "caipirinha", "whisky", "vodka", "licor", "batida", "conhaque"):
        t.add("alcool")
    return sorted(t)


def estado_de(d: str) -> str:
    if tem(d, "cru", "crua", "crus", "cruas"):
        return "cru"
    if tem(d, "cozido", "cozida", "cozidos", "cozidas", "grelhado", "grelhada", "assado", "assada", "frito", "frita",
           "refogado", "refogada", "ensopado", "braseado", "braseada", "a milanesa", "a vapor"):
        return "cozido"
    return "pronto"


def num(v):
    return 0 if v is None or isinstance(v, str) else v


def q(s):
    return "'" + str(s).replace("'", "''") + "'"


def main(path: str):
    dados = json.load(open(path, encoding="utf-8"))
    linhas = []
    for a in dados["alimentos"]:
        c = a["composicao_centesimal"]
        kcal = c["energia_kcal"]
        tags = tags_de(a)
        # Pratos prontos e industrializados têm ingredientes não detalhados: ficam fora do gerador
        # para não arriscar alergias e restrições escondidas.
        fora = a["grupo"] in ("Alimentos preparados", "Outros alimentos industrializados", "Miscelâneas")
        ativo = kcal is not None and "alcool" not in tags and not fora
        micro = {"minerais": a.get("minerais") or {}, "vitaminas": a.get("vitaminas") or {}}
        linhas.append(
            "(" + ", ".join([
                "'TACO'", q(a["id"]), q(a["descricao"]), q(a["grupo"]), q(estado_de(a["descricao"])),
                str(num(kcal)), str(num(c["proteina_g"])), str(num(c["carboidrato_g"])), str(num(c["lipideos_g"])),
                str(num(c["fibra_alimentar_g"])),
                "null" if (a.get("minerais") or {}).get("sodio_mg") is None else str(num(a["minerais"]["sodio_mg"])),
                q(json.dumps(micro, ensure_ascii=False)) + "::jsonb",
                "array[" + ",".join(q(t) for t in tags) + "]::text[]",
                "true" if ativo else "false",
            ]) + ")"
        )
    print("-- Base TACO 4ª edição (NEPA/UNICAMP, 2011): " + str(len(linhas)) + " alimentos. Gerado por scripts/gerar_seed_taco.py")
    print("insert into public.alimentos (fonte, codigo_fonte, nome, grupo, estado, kcal, proteina_g, carboidrato_g, gordura_g, fibra_g, sodio_mg, micronutrientes, tags, ativo_no_plano) values")
    print(",\n".join(linhas))
    print("on conflict (fonte, codigo_fonte) do nothing;")


if __name__ == "__main__":
    main(sys.argv[1])
