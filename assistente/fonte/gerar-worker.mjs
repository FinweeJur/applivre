// Gera assistente/_worker.js (Cloudflare Pages Advanced Mode) com a base de conhecimento embutida.
// Uso: node assistente/fonte/gerar-worker.mjs [destino-extra]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const base = path.join(aqui, 'conhecimento.json');
if (!fs.existsSync(base)) throw new Error('Rode assistente/fonte/gerar-conhecimento.mjs primeiro.');
const conhecimento = fs.readFileSync(base, 'utf8');
const template = fs.readFileSync(path.join(aqui, 'worker-template.js'), 'utf8');
if (!template.includes('/*__KB__*/ null')) throw new Error('Placeholder da base não encontrado no template.');
if (!template.includes('/*__RAG__*/')) throw new Error('Placeholder do RAG não encontrado no template.');
const rag = fs.readFileSync(path.join(aqui, 'rag.mjs'), 'utf8').replace(/^export /gm, '');
const comRag = template.replace('/*__RAG__*/', () => rag);
const codigo = comRag.replace('/*__KB__*/ null', () => conhecimento);
const destinos = [path.join(aqui, '..', '_worker.js'), ...process.argv.slice(2)];
for (const destino of destinos) {
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  fs.writeFileSync(destino, codigo, 'utf8');
  console.log('worker gerado:', destino, Math.round(Buffer.byteLength(codigo) / 1024), 'KB');
}
