#!/usr/bin/env python3
"""Gerador de plano de treino: 5 dias (segunda a sexta), para ganhar massa ou definir.

Cada exercício vem com um link que busca o vídeo dentro do canal do Renato Cariani.

Ao iniciar, pede usuário e senha (ou cria a conta na primeira vez).

Uso interativo:  python3 gerador_treino.py
Uso por opções:  python3 gerador_treino.py --objetivo massa --nivel iniciante
Salvar em .md:   python3 gerador_treino.py --objetivo definicao --nivel avancado --salvar plano.md
"""
import argparse
import getpass
import hashlib
import hmac
import json
import os
import re
import sys
from pathlib import Path
from urllib.parse import quote_plus

DIAS = ["Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira"]

OBJETIVOS = {
    "massa": {
        "nome": "Ganhar massa",
        "reps": "8-12",
        "descanso": "60-90s",
        "cardio": None,
    },
    "definicao": {
        "nome": "Definir",
        "reps": "12-15",
        "descanso": "30-45s",
        "cardio": "Cardio de 20-30 min (esteira, bicicleta ou elíptico) ao final do treino",
    },
}
NIVEIS = ("iniciante", "intermediario", "avancado")
SERIES = {"iniciante": 3, "intermediario": 3, "avancado": 4}
MAX_POR_GRUPO = {"iniciante": 2, "intermediario": 3, "avancado": 4}

# O primeiro exercício de cada lista é o principal (composto).
EXERCICIOS = {
    "peito": ["Supino reto", "Supino inclinado com halteres", "Crucifixo", "Crossover na polia"],
    "costas": ["Puxada na frente", "Remada curvada", "Remada baixa", "Pulldown com corda"],
    "ombros": ["Desenvolvimento com halteres", "Elevação lateral", "Elevação frontal", "Face pull"],
    "biceps": ["Rosca direta", "Rosca alternada", "Rosca martelo"],
    "triceps": ["Tríceps pulley", "Tríceps testa", "Tríceps corda"],
    "quadriceps": ["Agachamento livre", "Leg press", "Cadeira extensora", "Afundo"],
    "posterior": ["Stiff", "Mesa flexora", "Cadeira flexora", "Elevação pélvica"],
    "panturrilha": ["Panturrilha em pé", "Panturrilha sentado"],
    "abdomen": ["Prancha abdominal", "Abdominal infra", "Abdominal na polia"],
}

# Divisão fixa de segunda a sexta: (título, [(grupo, quantidade de exercícios)]).
SEMANA = [
    ("Peito e tríceps", [("peito", 3), ("triceps", 3)]),
    ("Costas e bíceps", [("costas", 3), ("biceps", 3)]),
    ("Pernas (quadríceps)", [("quadriceps", 3), ("panturrilha", 1)]),
    ("Ombros e abdômen", [("ombros", 3), ("abdomen", 2)]),
    ("Posterior de coxa e glúteos", [("posterior", 3), ("panturrilha", 1), ("abdomen", 1)]),
]


CANAL = "https://www.youtube.com/@renatocariani"


def link_video(exercicio):
    """Busca o exercício dentro do canal do Renato Cariani no YouTube."""
    return f"{CANAL}/search?query={quote_plus(exercicio)}"


def montar_dia(grupos, objetivo, nivel):
    cfg = OBJETIVOS[objetivo]
    itens = []
    for grupo, qtd in grupos:
        qtd = min(qtd, MAX_POR_GRUPO[nivel], len(EXERCICIOS[grupo]))
        for ex in EXERCICIOS[grupo][:qtd]:
            series, reps = SERIES[nivel], cfg["reps"]
            if grupo == "abdomen":
                series, reps = 3, "30-60s" if "Prancha" in ex else "15-20"
            elif grupo == "panturrilha":
                reps = "12-20"
            itens.append({"grupo": grupo, "exercicio": ex, "series": series,
                          "reps": reps, "descanso": cfg["descanso"], "video": link_video(ex)})
    return itens


def gerar_plano(objetivo, nivel):
    return [(DIAS[i], titulo, montar_dia(g, objetivo, nivel)) for i, (titulo, g) in enumerate(SEMANA)]


def formatar(objetivo, nivel, plano, markdown=False):
    cfg = OBJETIVOS[objetivo]
    L = []
    h1, h2 = ("# ", "## ") if markdown else ("", "")
    L.append(f"{h1}Plano de treino: {cfg['nome']} | nível {nivel} | segunda a sexta")
    for dia, titulo, itens in plano:
        L.append("")
        L.append(f"{h2}{dia}: {titulo}")
        if markdown:
            L.append("")
            L.append("| Exercício | Séries x reps | Descanso | Vídeo |")
            L.append("|---|---|---|---|")
            for i in itens:
                L.append(f"| {i['exercicio']} | {i['series']}x {i['reps']} | {i['descanso']} | [assistir]({i['video']}) |")
        else:
            for i in itens:
                L.append(f"  - {i['exercicio']}: {i['series']}x {i['reps']}, descanso {i['descanso']}")
                L.append(f"      vídeo: {i['video']}")
        if cfg["cardio"]:
            L.append(("\n" if markdown else "  ") + f"+ {cfg['cardio']}.")
    L.append("")
    L.append("Sábado e domingo: descanso. Aqueça 5-10 min antes de cada treino e aumente a carga aos poucos.")
    L.append("Consulte um profissional de educação física e um médico antes de começar.")
    return "\n".join(L)


# ---------------------------------------------------------------- autenticação
# Contas ficam em um arquivo local (nunca em texto puro: senha com salt + PBKDF2).
ARQUIVO_USUARIOS = Path(os.environ.get("GERADOR_TREINO_USUARIOS", Path.home() / ".gerador_treino" / "usuarios.json"))
ITERACOES = 200_000
MAX_TENTATIVAS = 3
USUARIO_VALIDO = re.compile(r"^[A-Za-z0-9_.-]{3,30}$")


def _hash(senha, salt):
    return hashlib.pbkdf2_hmac("sha256", senha.encode("utf-8"), salt, ITERACOES)


def carregar_usuarios():
    try:
        return json.loads(ARQUIVO_USUARIOS.read_text(encoding="utf-8"))
    except FileNotFoundError:
        return {}


def salvar_usuarios(usuarios):
    ARQUIVO_USUARIOS.parent.mkdir(parents=True, exist_ok=True)
    tmp = ARQUIVO_USUARIOS.with_suffix(".tmp")
    fd = os.open(tmp, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(fd, "w", encoding="utf-8") as f:
        json.dump(usuarios, f, indent=2)
    os.replace(tmp, ARQUIVO_USUARIOS)


def criar_conta():
    usuarios = carregar_usuarios()
    while True:
        usuario = input("Novo usuário (3-30 letras, números, _ . -): ").strip()
        if not USUARIO_VALIDO.match(usuario):
            print("Usuário inválido.")
        elif usuario.lower() in usuarios:
            print("Esse usuário já existe.")
        else:
            break
    while True:
        senha = getpass.getpass("Nova senha (mínimo 8 caracteres): ")
        if len(senha) < 8:
            print("Senha muito curta.")
        elif senha != getpass.getpass("Repita a senha: "):
            print("As senhas não conferem.")
        else:
            break
    salt = os.urandom(16)
    usuarios[usuario.lower()] = {"salt": salt.hex(), "hash": _hash(senha, salt).hex(), "nome": usuario}
    salvar_usuarios(usuarios)
    print("Conta criada.")
    return usuario


def entrar():
    usuarios = carregar_usuarios()
    for _ in range(MAX_TENTATIVAS):
        usuario = input("Usuário: ").strip()
        senha = getpass.getpass("Senha: ")
        reg = usuarios.get(usuario.lower())
        # calcula o hash mesmo se o usuário não existir, para não revelar quais usuários existem
        salt = bytes.fromhex(reg["salt"]) if reg else b"\0" * 16
        esperado = bytes.fromhex(reg["hash"]) if reg else b"\0" * 32
        if hmac.compare_digest(_hash(senha, salt), esperado) and reg:
            return reg["nome"]
        print("Usuário ou senha incorretos.")
    return None


def autenticar():
    """Pede login ou cadastro. Retorna o nome do usuário, ou None se falhar."""
    print("=== Gerador de Treino ===")
    if not carregar_usuarios():
        print("Nenhuma conta cadastrada ainda. Vamos criar a primeira.")
        return criar_conta()
    while True:
        op = input("[1] Entrar  [2] Criar conta  [0] Sair: ").strip()
        if op == "1":
            return entrar()
        if op == "2":
            return criar_conta()
        if op == "0":
            return None
        print("Opção inválida.")


def perguntar(texto, opcoes):
    while True:
        r = input(f"{texto} ({'/'.join(opcoes)}): ").strip().lower()
        if r in opcoes:
            return r
        print("Opção inválida.")


def main(argv=None):
    p = argparse.ArgumentParser(description="Gerador de plano de treino (segunda a sexta)")
    p.add_argument("--objetivo", choices=OBJETIVOS)
    p.add_argument("--nivel", choices=NIVEIS)
    p.add_argument("--salvar", metavar="ARQUIVO.md", help="salva o plano em Markdown")
    a = p.parse_args(argv)
    try:
        usuario = autenticar()
        if not usuario:
            print("Acesso negado.")
            return 1
        print(f"\nBem-vindo, {usuario}!\n")
        objetivo = a.objetivo or perguntar("Objetivo", list(OBJETIVOS))
        nivel = a.nivel or perguntar("Nível", list(NIVEIS))
    except (EOFError, KeyboardInterrupt):
        print("\nCancelado.")
        return 1

    plano = gerar_plano(objetivo, nivel)
    print(formatar(objetivo, nivel, plano))
    if a.salvar:
        with open(a.salvar, "w", encoding="utf-8") as f:
            f.write(formatar(objetivo, nivel, plano, markdown=True) + "\n")
        print(f"\nPlano salvo em {a.salvar}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
