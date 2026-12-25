#!/usr/bin/env node
// Radarward free one-time website check. No API key, no dependencies. Node.js 18+.
// Docs: https://github.com/Radarwardbot/radarward-skills

import { parseArgs } from "node:util";

const API = "https://radarward.com/api/ucretsiz-kontrol";
const KINDS = ["site", "ai", "ssl", "robots"];
const POLL_MS = 2000;
const REQUEST_TIMEOUT_MS = 30000;

const USAGE = `Kullanım: node radarward-check.mjs <alan-adı> [--kind ${KINDS.join("|")}] [--json] [--timeout saniye]

  --kind, -k     Kontrol türü (varsayılan: site)
  --json         API yanıtını JSON olarak yazdırır
  --timeout, -t  Sonuç için en uzun bekleme, saniye (varsayılan: 60)
  --help, -h     Bu yardım

Çıkış kodları: 0 tamamlandı, 1 site kontrol edilemedi, 2 geçersiz argüman, 3 API/ağ hatası`;

const MESSAGES = {
  invalid_input: "İstek geçersiz: alan adı veya kontrol türü eksik.",
  domain_invalid: "Geçerli bir alan adı yazın. Örneğin: siteniz.com",
  rate_limited: "Çok sayıda kontrol istendi. Bir süre sonra yeniden deneyin.",
  queue_unavailable: "Kontrol şu anda başlatılamıyor. Birkaç dakika sonra yeniden deneyin.",
  not_found: "Kontrol sonucu bulunamadı.",
};

class CheckError extends Error {
  constructor(message, exitCode) {
    super(message);
    this.exitCode = exitCode;
  }
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function request(url, options = {}) {
  let response;
  let body;
  try {
    response = await fetch(url, { ...options, signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
    body = await response.json().catch(() => null);
  } catch (error) {
    throw new CheckError(`Radarward'a bağlanılamadı: ${error.cause?.code ?? error.message}`, 3);
  }
  if (!response.ok || body === null) {
    const code = body?.error;
    const retryAfter = response.headers.get("retry-after");
    throw new CheckError(
      (MESSAGES[code] ?? "Beklenmeyen API yanıtı.") +
        ` (HTTP ${response.status}${code ? `, ${code}` : ""}${retryAfter ? `, Retry-After: ${retryAfter}` : ""})`,
      3,
    );
  }
  return body;
}

async function runCheck(site, kind, timeoutMs) {
  const created = await request(API, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ site, kind }),
  });
  if (!created.id) throw new CheckError("API yanıtında kontrol kimliği yok.", 3);

  const deadline = Date.now() + timeoutMs;
  for (;;) {
    const result = await request(`${API}/${encodeURIComponent(created.id)}`);
    if (result.status === "done" || result.status === "failed") return result;
    if (Date.now() + POLL_MS > deadline) {
      throw new CheckError(`Sonuç zamanında hazır olmadı. Sonra deneyin: ${API}/${created.id}`, 3);
    }
    await sleep(POLL_MS);
  }
}

function formatSummary(result) {
  const labels = { bad: "DÜZELTİN", warn: "İYİLEŞTİRİN", ok: "SORUNSUZ", info: "BİLGİ" };
  const lines = [result.summary, ""];
  for (const item of result.items ?? []) {
    lines.push(`[${labels[item.status] ?? item.status}] ${item.title}`, `  ${item.detail}`);
  }
  if (result.items?.length) lines.push("");
  lines.push(
    `Tür: ${result.kind} | Kontrol zamanı: ${result.checked_at}`,
    `Sonuç sayfası: ${result.report_url}`,
    "Bu tek seferlik bir kontroldür. 7/24 izleme: https://radarward.com/fiyatlandirma",
  );
  return lines.join("\n");
}

function readArgs() {
  let parsed;
  try {
    parsed = parseArgs({
      allowPositionals: true,
      options: {
        kind: { type: "string", short: "k", default: "site" },
        json: { type: "boolean", default: false },
        timeout: { type: "string", short: "t", default: "60" },
        help: { type: "boolean", short: "h", default: false },
      },
    });
  } catch (error) {
    throw new CheckError(`${error.message}\n\n${USAGE}`, 2);
  }
  const { values, positionals } = parsed;
  if (values.help) return { help: true };
  const timeout = Number(values.timeout);
  if (positionals.length !== 1) throw new CheckError(USAGE, 2);
  if (!KINDS.includes(values.kind)) throw new CheckError(`Geçersiz tür: ${values.kind}\n\n${USAGE}`, 2);
  if (!(timeout > 0)) throw new CheckError(`Geçersiz süre: ${values.timeout}\n\n${USAGE}`, 2);
  return { site: positionals[0], kind: values.kind, json: values.json, timeoutMs: timeout * 1000 };
}

try {
  const args = readArgs();
  if (args.help) {
    console.log(USAGE);
  } else {
    const result = await runCheck(args.site, args.kind, args.timeoutMs);
    console.log(args.json ? JSON.stringify(result, null, 2) : formatSummary(result));
    if (result.status === "failed") process.exitCode = 1;
  }
} catch (error) {
  console.error(error instanceof CheckError ? error.message : error);
  process.exitCode = error.exitCode ?? 3;
}
