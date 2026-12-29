#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { auditHtml, auditUrl, formatMarkdown } = require('../lib/auditor');

function printHelp() {
  console.log(`
TAVARDT México — Auditor Consent Mode v2 & LFPDPPP

Uso:
  npx @tavardt-mx/consent-mode-v2-framework <url-or-html-file> [options]

Opciones:
  --json       Salida estructurada en JSON
  --markdown   Salida en Markdown lista para Pull Requests / informes
  --strict     Devuelve código 1 si la puntuación es menor a 80
  -h, --help   Muestra esta ayuda

Ejemplos:
  npx @tavardt-mx/consent-mode-v2-framework https://ag.tavardt.com/mx/
  npx @tavardt-mx/consent-mode-v2-framework ./index.html --markdown
`);
}

function printScorecard(report) {
  const barFilled = Math.round(report.score / 5);
  const bar = '#'.repeat(barFilled) + '-'.repeat(20 - barFilled);
  console.log('');
  console.log('==============================================================');
  console.log('  TAVARDT México — Auditor Consent Mode v2 & LFPDPPP');
  console.log('==============================================================');
  console.log(`  Objetivo:  ${report.url}`);
  console.log(`  Puntuación:   [${bar}] ${report.score}/100 (Nota ${report.grade})`);
  console.log(`  Estado:  ${report.compliant ? "CONFORME (>= 80)" : "ATENCIÓN — RIESGO REGULATORIO / ADS (< 80)"}`);
  console.log('--------------------------------------------------------------');
  for (const c of report.checks) {
    const badge = c.passed ? '[OK]   ' : '[FAIL] ';
    console.log(`  ${badge} ${c.label} (+${c.points} pts)`);
    console.log(`           ${c.detail}`);
  }
  console.log('--------------------------------------------------------------');
  console.log('  Validador web: https://tools.tavardt.com/mx/validador-consent-mode-v2-lfpdppp/');
  console.log('==============================================================');
  console.log('');
}

function looksLikeLocalPath(target) {
  return (
    target.startsWith('./') ||
    target.startsWith('../') ||
    target.startsWith('/') ||
    /^[a-zA-Z]:[\\/]/.test(target) ||
    /\.html?$/i.test(target)
  );
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes('-h') || args.includes('--help')) {
    printHelp();
    process.exit(0);
  }

  const target = args.find((a) => !a.startsWith('-'));
  if (!target) {
    console.error("Error: indique una URL o ruta de archivo HTML local.");
    process.exit(1);
  }

  const useJson = args.includes('--json');
  const useMarkdown = args.includes('--markdown');
  const strict = args.includes('--strict');

  let report;
  const localPath = path.resolve(process.cwd(), target);
  if (fs.existsSync(localPath) && fs.statSync(localPath).isFile()) {
    const html = fs.readFileSync(localPath, 'utf8');
    report = auditHtml(html, localPath);
  } else if (!/^https?:\/\//i.test(target) && looksLikeLocalPath(target)) {
    throw new Error("Archivo HTML local no encontrado: {path}".replace('{path}', localPath));
  } else {
    report = await auditUrl(target);
  }

  if (useJson) {
    console.log(JSON.stringify(report, null, 2));
  } else if (useMarkdown) {
    console.log(formatMarkdown(report));
  } else {
    printScorecard(report);
  }

  if (strict && !report.compliant) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(`Error en la auditoría: ${err.message}`);
  process.exit(1);
});
