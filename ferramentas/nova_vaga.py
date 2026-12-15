#!/usr/bin/env python3
"""Cria uma vaga nova no site, com dados estruturados para o Google Vagas.

Uso:  python3 ferramentas/nova_vaga.py vaga.json
Exemplo de vaga.json:
{
  "titulo": "Auxiliar administrativo",
  "cidade": "Belo Horizonte",
  "uf": "MG",
  "requisitos": ["Ensino médio completo", "Experiência com rotinas administrativas"],
  "salario": "R$ 2.000,00",
  "beneficios": ["Vale-transporte", "Vale-refeição"],
  "data": "2026-12-10",
  "estagio": false
}
O script cria vaga-<titulo>-<cidade>.html, inclui o cartão em vagas.html
(com o filtro de cidade e a contagem) e a URL em sitemap.xml.
Depois de publicar, peça a indexação da URL nova no Search Console.
"""
import json, re, sys, os, html, unicodedata, datetime
from urllib.parse import quote

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://leticiaoliveirarh.com.br"
EMPRESA = "Letícia Oliveira Recursos Humanos"
EMAIL = "recursoshumanosoliv@gmail.com"
MOLDE = "vaga-eletricista-brumadinho.html"

def slug(t):
    t = unicodedata.normalize("NFD", t.lower())
    t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]+", "-", t).strip("-")

def esc(t): return html.escape(t, quote=False)

d = json.load(open(sys.argv[1], encoding="utf-8"))
titulo, cidade, uf = d["titulo"].strip(), d["cidade"].strip(), d["uf"].strip().upper()
reqs, bens = d["requisitos"], d.get("beneficios", [])
salario = d.get("salario", "").strip()
data = d.get("data") or datetime.date.today().isoformat()
local = f"{cidade} - {uf}"
arq = f"vaga-{slug(titulo)}-{slug(cidade)}.html"
url = f"{SITE}/{arq}"
assert not os.path.exists(os.path.join(ROOT, arq)), "essa vaga já existe: " + arq

s = open(os.path.join(ROOT, MOLDE), encoding="utf-8").read()
mt = re.search(r'<title>(.*?)</title>', s, re.S).group(1)
novo_t = f"{esc(titulo)}, {esc(local)} | {EMPRESA}"
desc_nova = (f"Vaga de {titulo[0].lower()+titulo[1:]} em {local}. Veja requisitos, salário e benefícios "
             f"e como se candidatar. Seleção conduzida por {EMPRESA}.")
mold_desc = re.search(r'<meta name="description" content="(.*?)"', s).group(1)
s = s.replace(mt, novo_t).replace(mold_desc, html.escape(desc_nova))
s = s.replace(f"{SITE}/{MOLDE}", url)
s = s.replace('Eletricista, Brumadinho - MG | ' + EMPRESA, novo_t)

# corpo
WA = "https://wa.me/5531920023668?text="
EMP = ('<div class="emp"><h2>Sua empresa também precisa contratar?</h2>'
       '<p>Eu conduzo a vaga do começo ao fim, e você recebe só os finalistas, cada um com um parecer escrito.</p>'
       '<div class="acts"><a class="btn line" href="recrutamento.html">Ver como funciona</a>'
       '<a class="quiet" href="' + WA + 'Ol%C3%A1%2C%20Let%C3%ADcia!%20Vim%20pelo%20site%20e%20quero%20conversar%20sobre%20a%20minha%20empresa.">'
       'Conversar no WhatsApp</a></div></div>')
msg = f"Olá, Letícia! Vim pelo site e tenho uma dúvida sobre a vaga de {titulo[0].lower()+titulo[1:]} ({local})."
s = re.sub(r'<a class="wa" href="[^"]+"', lambda m: '<a class="wa" href="' + html.escape(WA + quote(msg)) + '"', s, count=1)
ul = lambda xs: "<ul>" + "".join(f"<li>{esc(x)}</li>" for x in xs) + "</ul>"
sal_html = f'<p class="sal"><small>Salário</small>{esc(salario)}</p>' if salario else ""
ben_html = f'<h3 class="bh">Benefícios</h3>{ul(bens)}' if bens else ""
assunto = f"{titulo} - {local}"
corpo = f'''<section class="page-head band">
  <div class="in narrow">
    <a class="crumb" href="vagas.html">Todas as vagas</a>
    <h1>{esc(titulo)}</h1>
    <p class="loc">{esc(local)}</p>
  </div>
</section>
<section class="band jd">
  <div class="in narrow">
    <h2>Requisitos</h2>
    {ul(reqs)}
    
    <h2>Salário e benefícios</h2>
    {sal_html}{ben_html}
    <div class="apply">
      <h2>Como se candidatar</h2>
      <p>Envie seu currículo para <strong>{EMAIL}</strong> com o assunto "{esc(assunto)}".</p>
      <a class="btn" href="mailto:{EMAIL}?subject={assunto.replace(" ", "%20")}">Enviar currículo por e-mail</a>
    </div>
    {EMP}
  </div>
</section>'''
a = s.index('<main>') + len('<main>'); b = s.index('</main>')
s = s[:a] + corpo + s[b:]

# JobPosting
jd = f"<p><strong>Requisitos</strong></p>{ul(reqs)}"
if salario or bens:
    jd += "<p><strong>Salário e benefícios</strong></p>"
    if salario: jd += f"<p>{esc(salario)}</p>"
    if bens: jd += f"<p><strong>Benefícios</strong></p>{ul(bens)}"
dados = {"@context": "https://schema.org", "@type": "JobPosting", "title": titulo, "description": jd,
         "datePosted": data,
         "hiringOrganization": {"@type": "Organization", "name": EMPRESA, "sameAs": SITE + "/"},
         "jobLocation": {"@type": "Place", "address": {"@type": "PostalAddress", "addressLocality": cidade,
                                                      "addressRegion": uf, "addressCountry": "BR"}},
         "directApply": False}
if d.get("estagio") or titulo.lower().startswith("estágio"): dados["employmentType"] = "INTERN"
tag = '<script type="application/ld+json">' + json.dumps(dados, ensure_ascii=False) + '</script>'
s = re.sub(r'<script type="application/ld\+json">.*?</script>', lambda m: tag, s, count=1, flags=re.S)
open(os.path.join(ROOT, arq), "w", encoding="utf-8").write(s)

# vagas.html
p = os.path.join(ROOT, "vagas.html"); v = open(p, encoding="utf-8").read()
q = f"{slug(titulo).replace('-', ' ')}"
card = (f'<a class="job" href="{arq}" data-local="{esc(local)}" data-q="{esc(titulo.lower())} {q}">'
        f'<div><h3>{esc(titulo)}</h3><p class="meta">{esc(local)}</p></div><span class="go">Ver vaga</span></a>')
v = v.replace('<div class="jobs" id="jobs">', '<div class="jobs" id="jobs">' + card, 1)
if f'<option value="{local}">' not in v:
    v = v.replace('<option value="">Todas as cidades</option>',
                  f'<option value="">Todas as cidades</option><option value="{esc(local)}">{esc(local)}</option>', 1)
n = v.count('class="job"')
v = re.sub(r'(<p class="count" id="fn"[^>]*>)\d+ vagas?', lambda m: f"{m.group(1)}{n} vaga" + ("s" if n != 1 else ""), v, count=1)
open(p, "w", encoding="utf-8").write(v)

# sitemap
p = os.path.join(ROOT, "sitemap.xml"); x = open(p, encoding="utf-8").read()
x = x.replace("</urlset>", f"<url><loc>{url}</loc></url>\n</urlset>")
open(p, "w", encoding="utf-8").write(x)
print("Criada:", arq, "\nURL:", url, "\nVagas no site:", n)
