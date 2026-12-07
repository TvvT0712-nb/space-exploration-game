// R4 diagnosis fetch: rounds + board for the space game. Reads key silently, never prints it.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const HOME = os.homedir();
const SLUG = 'best-space-exploration-game-20261204-1200';
const OUT = path.join(HOME, 'workspace/makefun/space-exploration-entry', 'r4-board-fetch.json');

function apiKey() {
  const creds = JSON.parse(fs.readFileSync(path.join(HOME, '.makefun/credentials'), 'utf8'));
  return creds.keys['https://make.fun'].key;
}

async function get(suffix) {
  const res = await fetch(`https://make.fun/api/competitions/${SLUG}/${suffix}`, {
    headers: { 'x-api-key': apiKey(), 'accept': 'application/json' },
  });
  const text = await res.text();
  return { status: res.status, body: text };
}

const rounds = await get('rounds');
const board = await get('rounds/board');
const comp = await get('');
fs.writeFileSync(OUT, JSON.stringify({ fetched_at: new Date().toISOString(), rounds: JSON.parse(rounds.body), board: JSON.parse(board.body), competition: JSON.parse(comp.body) }, null, 2));
console.log('rounds status', rounds.status, 'board status', board.status, 'comp status', comp.status);
console.log('saved to', OUT);
