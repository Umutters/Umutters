// Katkı grafiğinden oyun animasyonları üretir: node generate.mjs <çıktı klasörü>
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ArcadeRenderer } from 'pacman-contribution-graph';

const GAMES = ['pacman', 'snake', 'tetris', 'breakout', 'galaga', 'bomberman', 'puzzle-bobble', 'minesweeper'];
const THEMES = { light: 'github', dark: 'github-dark' };

const username = process.env.GITHUB_USER;
const accessToken = process.env.GITHUB_TOKEN;
if (!username || !accessToken) throw new Error('GITHUB_USER ve GITHUB_TOKEN gerekli');

const outDir = process.argv[2] ?? 'dist';
mkdirSync(outDir, { recursive: true });

const render = (game, gameTheme) =>
  new Promise((resolve, reject) => {
    let svg = '';
    new ArcadeRenderer({
      game,
      platform: 'github',
      username,
      gameTheme,
      playerStyle: 'opportunistic',
      githubSettings: { accessToken },
      svgCallback: (result) => { svg = result; },
      gameOverCallback: () => resolve(svg),
      gameStatsCallback: () => {},
      pointsIncreasedCallback: () => {},
    }).start().catch(reject);
  });

for (const game of GAMES) {
  for (const [name, theme] of Object.entries(THEMES)) {
    const svg = await render(game, theme);
    if (!svg.includes('<svg')) throw new Error(`${game} (${name}) boş üretildi`);
    writeFileSync(join(outDir, `${game}-${name}.svg`), svg);
    console.log(`${game}-${name}.svg ${Math.round(svg.length / 1024)} KB`);
  }
}
