# 🎯 Aim Trainer - Legion Gaming

Een moderne aim training game gebouwd met Next.js, React en TypeScript. Train je precisie en snelheid door zo snel mogelijk op doelen te klikken!

## 📋 Overzicht

Aim Trainer is een interactieve web applicatie ontwikkeld voor Legion Gaming. Het spel test je precisie en reactiesnelheid door binnen 30 seconden zoveel mogelijk doelen te raken. Doelen verschijnen willekeurig op het scherm en verdwijnen automatisch na 1 seconde.

## ✨ Features

- **30 Seconden Gameplay**: Intensieve training sessies van 30 seconden
- **Dynamische Targets**: Doelen verschijnen willekeurig en verdwijnen automatisch na 1 seconde
- **Score Tracking**: Houd je score en high score bij
- **Leaderboard**: Top 10 scores worden opgeslagen in localStorage
- **Mooie UI**: Moderne gradient design met animaties en effecten
- **Responsive Design**: Werkt op verschillende schermformaten
- **LocalStorage Persistence**: Scores worden lokaal opgeslagen

## 🛠️ Tech Stack

- **Framework**: Next.js 15.5.4 (App Router)
- **UI Library**: React 19.1.0
- **Styling**: Tailwind CSS 4
- **Language**: TypeScript 5
- **Build Tool**: Turbopack

## 🚀 Installatie

### Vereisten

- Node.js 18+ 
- npm, yarn, pnpm of bun

### Stappen

1. Clone de repository:
```bash
git clone <repository-url>
cd rosh-minigame
```

2. Installeer dependencies:
```bash
npm install
# of
yarn install
# of
pnpm install
```

3. Start de development server:
```bash
npm run dev
# of
yarn dev
# of
pnpm dev
```

4. Open [http://localhost:3000](http://localhost:3000) in je browser

## 📖 Gebruik

1. **Start het spel**: Klik op "START TRAINING" op het hoofdmenu
2. **Wacht op countdown**: Het spel begint met een 3-2-1 countdown
3. **Klik op doelen**: Klik zo snel mogelijk op de rode cirkels die verschijnen
4. **Bekijk je score**: Na 30 seconden zie je je eindscore
5. **Voeg toe aan leaderboard**: Bij een hoge score kun je je naam invoeren voor het scoreboard

## 📁 Project Structuur

```
rosh-minigame/
├── app/
│   ├── page.tsx          # Hoofdpagina die AimTrainer component rendert
│   ├── layout.tsx        # Root layout
│   └── globals.css       # Global styles
├── components/
│   └── AimTrainer.tsx    # Hoofdcomponent met alle game logica
├── public/               # Statische assets
├── package.json          # Dependencies en scripts
└── README.md            # Deze file
```

## 🎮 Game Mechanica

- **Spelduur**: 30 seconden
- **Target grootte**: 50x50 pixels
- **Target lifetime**: 1 seconde (verdwijnt automatisch)
- **Spawn delay**: 300ms tussen targets
- **Score**: +1 per geraakt doel

## 🛠️ Development Scripts

```bash
# Development server met Turbopack
npm run dev

# Production build
npm run build

# Start production server
npm start

# Linting
npm run lint
```

## 📝 Game States

Het spel heeft verschillende states:
- `waiting`: Hoofdmenu
- `countdown`: 3-2-1 countdown voor start
- `playing`: Actief spel
- `gameOver`: Eindscherm met score
- `scoreboard`: Leaderboard weergave

## 💾 Data Opslag

Scores worden opgeslagen in browser localStorage:
- `aimTrainerHighScore`: Hoogste score
- `aimTrainerScoreboard`: Array met top 10 scores

## 🎨 Styling

De applicatie gebruikt Tailwind CSS met:
- Gradient backgrounds (slate-900, purple-900, blue-900)
- Glassmorphism effecten (backdrop-blur)
- Animaties en transitions
- Responsive design met mobile-first approach

## 📄 Licentie

Dit project is privé en eigendom van Legion Gaming.

## 👥 Credits

Ontwikkeld voor en door Legion Gaming - Het ultieme platform voor precisie training.
