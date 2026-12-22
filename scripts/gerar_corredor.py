"""Gera public/cartao/corredor-{f,m}.bin: corpo de atleta + ciclo de corrida para o cartão "Corrida".

Fontes (não vão para o repositório):
  - makehuman-data (npm): malha base, formas, roupa, cabelo e tênis do MakeHuman (CC0 desde 2020).
  - Xbot.glb (exemplos do three.js, Mixamo): só os movimentos do ciclo "run" (Mixamo: uso comercial livre).
Uso: python3 scripts/gerar_corredor.py <pasta makehuman-data/package> <Xbot.glb> <pasta de saída>

Formato (little-endian): uint32 x4 = nVertices, nIndices, nOssos, nQuadros;
  float32 escala; posições int16x3 (+1 material uint16); normais int8x4;
  ossos uint8x4; pesos uint8x4; índices uint16 (com enchimento p/ 4 bytes);
  matrizes float32 [quadro][osso][12] (linhas 3x4, já com a pose de repouso desfeita).
"""
import json, struct, sys
import numpy as np

MH, XBOT, SAIDA = sys.argv[1:4]
D = MH + "/public/data/"
NQ = 32
j = json.load(open(D + "models/human_full_size.json"))
V0 = np.array(j["vertices"], float).reshape(-1, 3)
F = np.array(j["faces"]).reshape(-1, 10)
ossos = j["bones"]
SI = np.array(j["skinIndices"]).reshape(-1, 4)
SW = np.array(j["skinWeights"], float).reshape(-1, 4)
JP = j["metadata"]["joint_pos_idxs"]
lista = sorted(json.load(open(MH + "/src/json/targets/target-list.json"))["targets"])
T = np.memmap(D + "targets/targets.bin", dtype="<i2", mode="r").reshape(len(lista), -1, 3)

def forma(sexo):
    v = V0.copy()
    m = "data/targets/macrodetails/"
    usar = {
        "f": {f"{m}caucasian-female-young.target": .4, f"{m}african-female-young.target": .6,
              f"{m}universal-female-young-maxmuscle-averageweight.target": .55, f"{m}universal-female-young-averagemuscle-averageweight.target": .10,
              f"{m}universal-female-young-averagemuscle-minweight.target": .35,
              f"{m}proportions/female-young-maxmuscle-averageweight-idealproportions.target": .6},
        "m": {f"{m}caucasian-male-young.target": .4, f"{m}african-male-young.target": .6,
              f"{m}universal-male-young-maxmuscle-averageweight.target": .6, f"{m}universal-male-young-averagemuscle-minweight.target": .4,
              f"{m}proportions/male-young-maxmuscle-averageweight-idealproportions.target": .6},
    }[sexo]
    for k, w in usar.items():
        v += T[lista.index(k)] * 1e-3 * w
    return v

# 22 ossos principais: nome -> (junta no MakeHuman, osso do Mixamo, pai)
OS = [("quadril", "pelvis.L____head", "Hips", None), ("coluna", "spine05____tail", "Spine", "quadril"), ("coluna1", "spine03____head", "Spine1", "coluna"),
      ("coluna2", "spine02____head", "Spine2", "coluna1"), ("pescoco", "neck01____head", "Neck", "coluna2"), ("cabeca", "head____head", "Head", "pescoco")]
for l, L in (("L", "Left"), ("R", "Right")):
    OS += [("ombro" + l, f"clavicle.{l}____head", L + "Shoulder", "coluna2"), ("braco" + l, f"upperarm01.{l}____head", L + "Arm", "ombro" + l),
           ("ante" + l, f"lowerarm01.{l}____head", L + "ForeArm", "braco" + l), ("mao" + l, f"wrist.{l}____head", L + "Hand", "ante" + l),
           ("coxa" + l, f"upperleg01.{l}____head", L + "UpLeg", "quadril"), ("perna" + l, f"lowerleg01.{l}____head", L + "Leg", "coxa" + l),
           ("pe" + l, f"foot.{l}____head", L + "Foot", "perna" + l), ("dedos" + l, f"toe1-1.{l}____head", L + "ToeBase", "pe" + l)]
nomes = [o[0] for o in OS]
idx = {n: i for i, n in enumerate(nomes)}
pai = [None if o[3] is None else idx[o[3]] for o in OS]

def grupo(n):
    """Osso principal de cada osso do MakeHuman."""
    b, l = (n[:-2], n[-1]) if n[-2:] in (".L", ".R") else (n, "")
    for p, a in (("clavicle", "ombro"), ("shoulder", "ombro"), ("upperarm", "braco"), ("lowerarm", "ante"), ("wrist", "mao"), ("finger", "mao"), ("metacarpal", "mao"),
                 ("upperleg", "coxa"), ("lowerleg", "perna"), ("foot", "pe"), ("toe", "dedos")):
        if b.startswith(p):
            return a + l
    if b.startswith("breast"): return "coluna2"
    if b.startswith("pelvis") or b in ("root", "spine05"): return "quadril"
    if b == "spine04": return "coluna"
    if b == "spine03": return "coluna1"
    if b in ("spine02", "spine01"): return "coluna2"
    if b.startswith("neck"): return "pescoco"
    return "cabeca"
MAPA = np.array([idx[grupo(b["name"].replace("____head", ""))] for b in ossos])
Wd = np.zeros((len(V0), len(OS)))
for k in range(4):
    np.add.at(Wd, (np.arange(len(V0)), MAPA[SI[:, k]]), SW[:, k])
Wd /= np.maximum(Wd.sum(1, keepdims=True), 1e-9)

# --- animação do Mixamo -------------------------------------------------------
b = open(XBOT, "rb").read(); n = struct.unpack("<I", b[12:16])[0]; g = json.loads(b[20:20 + n]); bin_ = b[28 + n:]
def acc(i):
    a = g["accessors"][i]; bv = g["bufferViews"][a["bufferView"]]; c = {"SCALAR": 1, "VEC3": 3, "VEC4": 4}[a["type"]]
    return np.frombuffer(bin_, "<f4", a["count"] * c, bv.get("byteOffset", 0) + a.get("byteOffset", 0)).reshape(-1, c).astype(float)
N = g["nodes"]; paiN = {c: i for i, x in enumerate(N) for c in x.get("children", [])}
nid = {x.get("name", "").replace("mixamorig:", ""): i for i, x in enumerate(N)}
run = next(a for a in g["animations"] if a["name"] == "run")
can = {(c["target"]["node"], c["target"]["path"]): run["samplers"][c["sampler"]] for c in run["channels"]}
dur = max(acc(s["input"]).max() for s in run["samplers"])
def Rq(q):
    x, y, z, w = q / np.linalg.norm(q)
    return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
def valor(i, p, t):
    s = can.get((i, p))
    if s is None or t is None:
        return np.array(N[i].get(p, {"rotation": [0, 0, 0, 1], "translation": [0, 0, 0], "scale": [1, 1, 1]}[p]), float)
    a, o = acc(s["input"])[:, 0], acc(s["output"])
    k = int(np.clip(np.searchsorted(a, t) - 1, 0, len(a) - 2)); f = np.clip((t - a[k]) / (a[k + 1] - a[k]), 0, 1); A, B = o[k], o[k + 1]
    if p == "rotation" and A @ B < 0: B = -B
    return A * (1 - f) + B * f
def mundo(t):
    m = {}
    def f(i):
        if i not in m:
            M = np.eye(4); M[:3, :3] = Rq(valor(i, "rotation", t)) * valor(i, "scale", t); M[:3, 3] = valor(i, "translation", t)
            m[i] = f(paiN[i]) @ M if i in paiN else M
        return m[i]
    return {o[0]: f(nid[o[2]]) for o in OS}
rot = lambda M: M[:3, :3] / np.linalg.norm(M[:3, :3], axis=0)

def alinhar(a, b):
    a, b = a / np.linalg.norm(a), b / np.linalg.norm(b); v = np.cross(a, b); c = a @ b
    K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]])
    return np.eye(3) + K + K @ K / (1 + c)
def eixo(k, a):
    k = k / np.linalg.norm(k); K = np.array([[0, -k[2], k[1]], [k[2], 0, -k[0]], [-k[1], k[0], 0]])
    return np.eye(3) + np.sin(a) * K + (1 - np.cos(a)) * K @ K

def fechar_maos(v, junta):
    """Fecha a mão em punho relaxado: gira cada falange em torno do eixo lateral do dedo."""
    v = v.copy()
    nm = [x["name"].replace("____head", "") for x in ossos]
    Wb = {}
    for k in range(4):
        for i in np.nonzero(SW[:, k])[0]:
            Wb.setdefault(nm[SI[i, k]], {}).setdefault(i, 0); Wb[nm[SI[i, k]]][i] += SW[i, k]
    for l in "LR":
        palma = np.cross(junta(f"finger2-1.{l}____head") - junta(f"wrist.{l}____head"), junta(f"finger5-1.{l}____head") - junta(f"finger2-1.{l}____head"))
        palma *= 1 if l == "L" else -1
        for d in range(1, 6):
            M = np.eye(4)
            for s in range(1, 4):
                p = junta(f"finger{d}-{s}.{l}____head"); q = junta(f"finger{d}-{s}.{l}____tail"); dirc = q - p
                ang = np.radians({1: (12, 28, 30)}.get(d, (62, 75, 45))[s - 1])
                ex = np.cross(dirc, palma); R = eixo(ex, ang * SINAL)
                L = np.eye(4); L[:3, :3] = R; L[:3, 3] = p - R @ p
                M = M @ L
                w = Wb.get(f"finger{d}-{s}.{l}", {})
                if w:
                    ii = np.array(list(w)); ww = np.array([w[i] for i in ii])[:, None]
                    v0 = np.c_[base[ii], np.ones(len(ii))]
                    v[ii] += ww * ((v0 @ M.T)[:, :3] - base[ii])
    return v
SINAL = 1

def proxy(nome, v):
    p = json.load(open(f"{D}proxies/{nome}/{nome.split('/')[-1]}.json"))
    r = np.array(p["ref_vIdxs"]); w = np.array(p["weights"], float); o = np.array(p["offsets"], float)
    pv = (v[r] * w[..., None]).sum(1) + o
    pf = np.array(p["faces"]).reshape(-1, 10)[:, 1:5]
    pw = np.einsum("ij,ijk->ik", np.clip(w, 0, None), Wd[r]); pw /= np.maximum(pw.sum(1, keepdims=True), 1e-9)
    return pv, pf, pw

for sexo in "fm":
    base = forma(sexo)
    junta = lambda n: base[JP[n]].mean(0)
    v = fechar_maos(base, junta)
    corpo = F[F[:, 5] == 0][:, 1:5]
    partes = [(v, corpo, Wd, 0)]
    for nome, mat in ([("clothes/female_sportsuit01", 1), ("hair/ponytail01", 2), ("clothes/shoes05", 3)] if sexo == "f" else [("hair/short04", 2), ("clothes/shoes05", 3)]):
        partes.append((*proxy(nome, v), mat))
    P, Q, W, Mt = [], [], [], []; n0 = 0
    J = np.array([(junta("pelvis.L____head") + junta("pelvis.R____head")) / 2 if o[0] == "quadril" else junta(o[1]) for o in OS])
    for pv, pf, pw, mat in partes:
        if mat == 0:  # tira os pés (dentro do tênis) e, na mulher, a pele sob a roupa
            fora = Wd[:, [idx["dedosL"], idx["dedosR"]]].sum(1) > .3
            fora |= (Wd[:, [idx["peL"], idx["peR"]]].sum(1) > .6)
            if sexo == "f":
                roupa = partes[1][0]; perto = np.array([np.sqrt(((roupa - q) ** 2).sum(1).min()) for q in pv])
                barra = roupa[:, 1].min()  # tornozelo da calça
                perna = Wd[:, [idx[k] for k in ("coxaL", "coxaR", "pernaL", "pernaR")]].sum(1)
                fora |= (perna > .5) & (pv[:, 1] > barra - .02)
                nb = np.zeros_like(pv); qf = np.cross(pv[pf[:, 2]] - pv[pf[:, 0]], pv[pf[:, 3]] - pv[pf[:, 1]])
                for k in range(4): np.add.at(nb, pf[:, k], qf)
                nb /= np.maximum(np.linalg.norm(nb, axis=1, keepdims=True), 1e-9)
                pv = pv - nb * (.10 * np.clip((.35 - perto) / .15, 0, 1))[:, None]
            pf = pf[~fora[pf].any(1)]
        if mat == 3 and sexo == "f":  # a meia do tênis fica por baixo da calça
            pf = pf[~(pv[pf][:, :, 1] > partes[1][0][:, 1].min() + .22).all(1)]
        usados, inv = np.unique(pf, return_inverse=True); inv = inv.reshape(-1, 4)
        m = np.full(len(usados), mat, float)
        if mat == 0 and sexo == "m":  # roupa de compressão "pintada": regata e bermuda
            y = pv[usados, 1]; w = pw[usados]
            tronco = w[:, [idx[k] for k in ("quadril", "coluna", "coluna1", "coluna2")]].sum(1)
            coxa = w[:, [idx["coxaL"], idx["coxaR"]]].sum(1); alto = J[idx["coxaL"], 1]; joelho = J[idx["pernaL"], 1]
            m[(tronco > .55) | ((coxa > .4) & (y > joelho + .30 * (alto - joelho)))] = 1
        P.append(pv[usados]); W.append(pw[usados]); Mt.append(m); Q.append(inv + n0); n0 += len(usados)
    P, W, Mt, Q = np.vstack(P), np.vstack(W), np.concatenate(Mt), np.vstack(Q)
    tri = np.vstack([Q[:, [0, 1, 2]], Q[:, [0, 2, 3]]])
    chao = P[:, 1].min(); esc = (1.70 if sexo == "f" else 1.78) / (P[Mt != 2, 1].max() - chao)
    P = (P - [0, chao, 0]) * esc; J = (J - [0, chao, 0]) * esc
    nf = np.cross(P[tri[:, 1]] - P[tri[:, 0]], P[tri[:, 2]] - P[tri[:, 0]]); Nn = np.zeros_like(P)
    for k in range(3): np.add.at(Nn, tri[:, k], nf)
    Nn /= np.maximum(np.linalg.norm(Nn, axis=1, keepdims=True), 1e-9)
    # retarget: rotação de mundo do Mixamo, corrigida da pose em A para a pose em T
    rep = mundo(None); prox = {"quadril": "coluna", "coluna": "coluna1", "coluna1": "coluna2", "coluna2": "pescoco", "pescoco": "cabeca"}
    for l in "LR": prox |= {"ombro" + l: "braco" + l, "braco" + l: "ante" + l, "ante" + l: "mao" + l, "coxa" + l: "perna" + l, "perna" + l: "pe" + l, "pe" + l: "dedos" + l}
    AL = []
    for i, o in enumerate(OS):
        c = prox.get(o[0])
        if c and not o[0].startswith(("quadril", "coluna", "pescoco", "pe", "ombro")) or (c and o[0].startswith("perna")):
            AL.append(alinhar(J[idx[c]] - J[i], rep[c][:3, 3] - rep[o[0]][:3, 3]))
        else: AL.append(AL[idx["ante" + o[0][-1]]] if o[0].startswith("mao") else np.eye(3))
    quad = []
    hx = rep["quadril"][1, 3]
    for q in range(NQ):
        w = mundo(q / NQ * dur); R = []; X = []
        for i, o in enumerate(OS):
            R.append(rot(w[o[0]]) @ rot(rep[o[0]]).T @ AL[i])
            X.append(w["quadril"][:3, 3] * J[0, 1] / hx if pai[i] is None else X[pai[i]] + R[pai[i]] @ (J[i] - J[pai[i]]))
        quad.append([np.c_[R[i], X[i] - R[i] @ J[i]] for i in range(len(OS))])
    quad = np.array(quad)
    # assenta o pé no chão no ponto mais baixo do ciclo
    ph = np.c_[P, np.ones(len(P))]
    baixo = min((np.einsum("vb,bij,vj->vi", W, quad[q], ph)[:, 1]).min() for q in range(0, NQ, 2)); quad[:, :, 1, 3] -= baixo
    o4 = np.argsort(-W, 1)[:, :4]; w4 = np.take_along_axis(W, o4, 1); w4 /= w4.sum(1, keepdims=True); w8 = np.round(w4 * 255).astype(int); w8[:, 0] += 255 - w8.sum(1)
    S = np.abs(P).max() / 32767
    ind = tri.astype("<u2").reshape(-1); ind = np.r_[ind, np.zeros(len(ind) % 2, "<u2")].astype("<u2")
    with open(f"{SAIDA}/corredor-{sexo}.bin", "wb") as f:
        f.write(struct.pack("<4If", len(P), tri.size, len(OS), NQ, S))
        f.write(np.c_[np.round(P / S), Mt].astype("<i2").tobytes()); f.write(np.c_[np.round(Nn * 127), np.zeros(len(P))].astype("i1").tobytes())
        f.write(o4.astype("u1").tobytes()); f.write(w8.astype("u1").tobytes()); f.write(ind.tobytes()); f.write(quad.astype("<f4").tobytes())
    print(sexo, len(P), "vértices", tri.shape[0], "triângulos; chão", round(baixo, 3), "altura", P[:, 1].max().round(2))
