# Radarward Agent Skills

**English** · [Türkçe](README_TR.md)

The official, free [Radarward](https://radarward.com) skill for Claude Code, Cursor, Codex and other agents that support the [Agent Skills](https://agentskills.io) standard.

| Skill | What it does |
| --- | --- |
| [`radarward-site-check`](skills/radarward-site-check/SKILL.md) | Checks a website once, explains the result and tells you what to fix first. |

No API key, account or dependencies are needed. Node.js 18+ or curl is enough.

## Installation

### One command

With the open source [`skills`](https://github.com/vercel-labs/skills) tool (Node.js 22.20+):

```bash
# Claude Code
npx skills add Radarwardbot/radarward-skills --skill radarward-site-check -a claude-code -g

# Cursor
npx skills add Radarwardbot/radarward-skills --skill radarward-site-check -a cursor -g

# Codex
npx skills add Radarwardbot/radarward-skills --skill radarward-site-check -a codex -g
```

`-g` installs the skill for all your projects. Remove it to install only in the current project. `skills` is a third-party tool and sends anonymous usage data; to turn that off, set `DISABLE_TELEMETRY=1`.

### Manual installation

Copy the `skills/radarward-site-check` folder into your agent's skill folder:

| Agent | User-wide | Project |
| --- | --- | --- |
| [Claude Code](https://code.claude.com/docs/en/skills) | `~/.claude/skills/` | `.claude/skills/` |
| [Cursor](https://cursor.com/docs/skills) | `~/.cursor/skills/` or `~/.agents/skills/` | `.cursor/skills/` or `.agents/skills/` |
| [Codex](https://developers.openai.com/codex/skills) | `~/.agents/skills/` | `.agents/skills/` |

macOS, Linux and Git Bash (Claude Code example):

```bash
git clone https://github.com/Radarwardbot/radarward-skills.git
mkdir -p ~/.claude/skills
cp -r radarward-skills/skills/radarward-site-check ~/.claude/skills/
```

Windows PowerShell:

```powershell
git clone https://github.com/Radarwardbot/radarward-skills.git
New-Item -ItemType Directory -Force "$HOME\.claude\skills" | Out-Null
Copy-Item -Recurse radarward-skills\skills\radarward-site-check "$HOME\.claude\skills\"
```

## Usage

Ask your agent in plain language, in English or Turkish:

- "Check my website example.com"
- "When does my SSL certificate expire?"
- "Is Googlebot or ChatGPT blocked on example.com?"
- "example.com sitemi kontrol et"

In Claude Code you can also call it directly with `/radarward-site-check`.

### Run the scripts without an agent

```bash
cd radarward-skills/skills/radarward-site-check
node scripts/radarward-check.mjs example.com
node scripts/radarward-check.mjs example.com --kind ssl --json
sh scripts/radarward-check.sh example.com robots
```

The `.sh` script prints a readable summary if `jq` is installed, otherwise the JSON response of the API. Script messages and API texts are currently in Turkish; your agent answers in your language.

### Check types

| Type | What it looks at | Score |
| --- | --- | --- |
| `site` | Searchability, security, speed, mobile friendliness and AI access of the homepage | 0-100 |
| `ai` | AI crawler permissions, llms.txt, readability without JavaScript | 0-100 |
| `ssl` | SSL certificate and domain expiry | None |
| `robots` | Googlebot access, noindex, X-Robots-Tag, robots.txt | None |

## Live sample output

Taken for `example.com` on 25 December 2026, in the original Turkish:

```text
example.com: Ön kontrol skoru 75/100. 3 düzeltilecek, 6 iyileştirilebilecek, 10 sorunsuz madde.

[DÜZELTİN] Güvenlik başlıkları
  4 temel güvenlik başlığının hiçbiri yok; site tarayıcı tarafındaki saldırılara karşı korumasız kalır.
[DÜZELTİN] Meta açıklama
  Meta açıklama yok; arama sonucundaki tanıtım yazısını Google kendisi seçer.
[DÜZELTİN] Ana başlık (H1)
  Sayfada ana başlık yok.
[İYİLEŞTİRİN] Site haritası
  Site haritası bulunamadı; arama motorları yeni sayfaları geç bulabilir.
[İYİLEŞTİRİN] Asıl adres (canonical)
  Sayfa asıl adresini bildirmiyor; aynı içerik birden çok adreste açılıyorsa sıralama bölünebilir.
```

In English: the pre-check score is 75/100, with 3 items to fix, 6 to improve and 10 without problems. To fix (`DÜZELTİN`): missing security headers, meta description and main heading (H1). To improve (`İYİLEŞTİRİN`): missing sitemap and canonical address.

## Limits and privacy

- If too many checks are requested, the API returns `429` and `{"error":"rate_limited"}`. No exact limit is published; wait for a while and try again, and do not run the script in a loop.
- If the same site and type are requested again within a short time, the previous result may be returned. The time of the result is in the `checked_at` field.
- Anyone who has the link can open the result page. Do not submit domain names you need to keep private.
- Radarwardbot follows robots.txt. If the site does not allow it, the `site` check ends with `robots_blocked`.

## One-time check and 24/7 monitoring

| | This skill (free) | Radarward plans |
| --- | --- | --- |
| When does it run? | Once, when you ask | 24/7 on its schedule, without you starting it |
| What does it look at? | The homepage and a few public files | All scanned pages of your site |
| If the site goes down? | Sends no alert | Confirms with consecutive checks and alerts you |
| If it finds a problem? | Shows the most important findings | Writes the evidence, the affected addresses and the fix |
| History | A single result page | Score history, changes and reports |

Plans and current prices: [radarward.com/fiyatlandirma](https://radarward.com/fiyatlandirma)

## Related repositories

- [radarward-mcp](https://github.com/Radarwardbot/radarward-mcp): Connect your monitored sites to your AI assistant, with read and write tools (Pro and above). Existing keys stay read-only; writing needs a key with read and write access.
- [radarward-examples](https://github.com/Radarwardbot/radarward-examples): curl, Node.js, Python and GitHub Actions examples.
- [radarward-check](https://github.com/Radarwardbot/radarward-check): Free open-source command-line tool and GitHub Action for a one-time website check.
- [awesome-website-monitoring](https://github.com/Radarwardbot/awesome-website-monitoring): Curated list of tools and resources for technical SEO and website monitoring.

## License

[MIT](LICENSE). The license covers the files in this repository; the Radarward service and brand are subject to the [terms of use](https://radarward.com/yasal/kullanim-kosullari).
