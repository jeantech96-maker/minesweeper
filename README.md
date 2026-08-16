# 💣 Campo Minado Pro

**Minesweeper Online — Edição Premium**

Jogo de Campo Minado (Minesweeper) para navegador, com interface Material Design, sons sintetizados via Web Audio API, efeitos de fogos de artifício em Canvas, e sistema completo de pontuação e estatísticas.

## ✨ Funcionalidades

- **4 Níveis de Dificuldade**: Fácil (9×9), Médio (16×16), Difícil (22×22), Expert (30×30)
- **Sons Sintetizados**: Web Audio API — sem arquivos externos de áudio
- **Efeitos Visuais**: Fogos de artifício em Canvas ao vencer
- **Sistema de Pontuação**: Score baseado em dificuldade e tempo
- **Estatísticas Persistentes**: LocalStorage — jogos, vitórias, derrotas, melhor tempo
- **Tema Claro/Escuro**: Alternância automática ou manual
- **Mobile-Friendly**: Long press para bandeiras, canvas responsivo
- **Acessibilidade**: Navegação por teclado, ARIA labels, skip-to-content, leitor de tela
- **SEO Otimizado**: Meta tags, Open Graph, Twitter Cards, Schema.org JSON-LD, robots.txt, sitemap.xml

## 🎮 Como Jogar

| Ação | Desktop | Mobile |
|------|---------|--------|
| Revelar célula | Clique esquerdo | Toque rápido |
| Colocar bandeira | Clique direito | Toque longo (400ms) |
| Chord (revelar adjacentes) | Clique duplo | — |
| Mover cursor | — | — |
| Reiniciar | Tecla R | Botão Novo Jogo |

### Navegação por Teclado (Tabuleiro)

- **Setas**: Mover cursor entre células
- **Enter/Espaço**: Revelar célula
- **Shift+Enter / Tecla F**: Colocar/remover bandeira
- **R**: Novo jogo

## 🔧 Tecnologias

- HTML5 + CSS3 + JavaScript puro
- Canvas API (renderização do tabuleiro)
- Web Audio API (sons)
- Bootstrap 5.3 (modal de ajuda)
- Google Material Icons
- Google Fonts (Roboto + Orbitron)

## 📁 Estrutura

```
minesweeper-pro/
├── index.html          # Página principal (SEO + acessibilidade)
├── css/
│   └── style.css       # Estilos Material Design + dark mode + responsivo
├── js/
│   ├── game.js         # Engine do jogo (Canvas + lógica + touch + teclado)
│   ├── sounds.js       # Sistema de sons (Web Audio API)
│   └── fireworks.js    # Motor de fogos de artifício
├── robots.txt          # Directivas para crawlers
├── sitemap.xml         # Sitemap para indexação
├── manifest.json       # PWA manifest
└── README.md
```

## 🚀 SEO & Acessibilidade

### Otimizações SEO
- Meta description, keywords, author, robots
- Open Graph (Facebook) e Twitter Cards
- Schema.org JSON-LD (WebApplication + Game)
- Canonical URL
- Seção de conteúdo HTML indexável (não renderizada em Canvas)
- robots.txt e sitemap.xml
- PWA manifest.json

### Acessibilidade (WCAG)
- Skip-to-content link
- HTML semântico (header, nav, section, footer, main)
- ARIA roles (grid, radiogroup, radio, dialog, toolbar, status)
- ARIA labels em todos os botões e elementos interativos
- aria-checked e aria-pressed atualizados dinamicamente
- aria-live para anúncios ao leitor de tela
- tabindex no canvas para navegação por teclado
- focus-visible para indicadores de foco
- prefers-reduced-motion respeitado

## 📄 Licença

Projeto educacional — uso livre.
