# Portfólio — Erik Giuseppe Kato Bandeira

Site estático (HTML + CSS + JS puro, sem build).

```
index.html                     conteúdo e estrutura
styles.css                     design system, layout e motion
main.js                        interações (nav, menu, reveal, console de API, copiar e-mail, relógio)
assets/Curriculo-Erik-Giuseppe-Kato-Bandeira.pdf currículo para download
assets/favicon.svg             ícone
```

## Rodar localmente

```powershell
python -m http.server 5173
```

Abra http://localhost:5173.

## Publicar

Qualquer hospedagem estática serve: GitHub Pages, Vercel, Netlify ou Cloudflare Pages.
Basta enviar a pasta inteira; não há etapa de build.

## Princípios de motion (ref. emilkowalski/skills)

- Só `transform` e `opacity`; nunca `transition: all`.
- Easing forte de saída: `cubic-bezier(0.23, 1, 0.32, 1)`; nada de ease-in em UI.
- Botões: `scale(0.97)` no `:active`, 160 ms.
- Hover só em `(hover: hover) and (pointer: fine)`.
- Uma entrada por bloco ao rolar, uma única vez; números não se movem por estética.
- `prefers-reduced-motion`: mantém opacidade e remove deslocamentos.
