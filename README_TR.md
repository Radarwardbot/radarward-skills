# Radarward Agent Skills

[English](README.md) · **Türkçe**

Claude Code, Cursor, Codex ve [Agent Skills](https://agentskills.io) standardını destekleyen diğer ajanlar için resmi, ücretsiz [Radarward](https://radarward.com) skill'i.

| Skill | Ne yapar |
| --- | --- |
| [`radarward-site-check`](skills/radarward-site-check/SKILL.md) | Bir siteyi bir kez kontrol eder, sonucu yorumlar ve önce neyin düzeltileceğini söyler. |

API anahtarı, üyelik ve bağımlılık gerekmez. Node.js 18+ ya da curl yeterlidir.

## Kurulum

### Tek komut

Açık kaynaklı [`skills`](https://github.com/vercel-labs/skills) aracıyla (Node.js 22.20+):

```bash
# Claude Code
npx skills add Radarwardbot/radarward-skills --skill radarward-site-check -a claude-code -g

# Cursor
npx skills add Radarwardbot/radarward-skills --skill radarward-site-check -a cursor -g

# Codex
npx skills add Radarwardbot/radarward-skills --skill radarward-site-check -a codex -g
```

`-g` skill'i bütün projeleriniz için kurar. Yalnızca bulunduğunuz projeye kurmak için kaldırın. `skills` üçüncü taraf bir araçtır ve anonim kullanım verisi gönderir; kapatmak için `DISABLE_TELEMETRY=1` ayarlayın.

### Elle kurulum

`skills/radarward-site-check` klasörünü ajanınızın skill klasörüne kopyalayın:

| Ajan | Kullanıcı geneli | Proje |
| --- | --- | --- |
| [Claude Code](https://code.claude.com/docs/en/skills) | `~/.claude/skills/` | `.claude/skills/` |
| [Cursor](https://cursor.com/docs/skills) | `~/.cursor/skills/` veya `~/.agents/skills/` | `.cursor/skills/` veya `.agents/skills/` |
| [Codex](https://developers.openai.com/codex/skills) | `~/.agents/skills/` | `.agents/skills/` |

macOS, Linux ve Git Bash (Claude Code örneği):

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

## Kullanım

Ajanınıza doğal dille, Türkçe ya da İngilizce yazın:

- "example.com sitemi kontrol et"
- "SSL sertifikamın süresi ne zaman doluyor?"
- "Googlebot ya da ChatGPT example.com sitesinde engelli mi?"
- "Check my website example.com"

Claude Code'da `/radarward-site-check` ile doğrudan da çağırabilirsiniz.

### Betikleri ajansız çalıştırma

```bash
cd radarward-skills/skills/radarward-site-check
node scripts/radarward-check.mjs example.com
node scripts/radarward-check.mjs example.com --kind ssl --json
sh scripts/radarward-check.sh example.com robots
```

`.sh` betiği `jq` kuruluysa okunabilir özet, değilse API'nin JSON yanıtını yazdırır. Betik mesajları ve API metinleri şu anda Türkçedir; ajanınız sizin dilinizde yanıt verir.

### Kontrol türleri

| Tür | Baktıkları | Skor |
| --- | --- | --- |
| `site` | Ana sayfanın aranabilirliği, güvenliği, hızı, mobil uygunluğu ve yapay zekâ erişimi | 0-100 |
| `ai` | Yapay zekâ botlarının izni, llms.txt, JavaScript olmadan okunabilirlik | 0-100 |
| `ssl` | SSL sertifikası ve alan adı bitiş süresi | Yok |
| `robots` | Googlebot erişimi, noindex, X-Robots-Tag, robots.txt | Yok |

## Canlı örnek çıktı

25 Aralık 2026'da `example.com` için alındı, özgün Türkçe hâliyle:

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

Özetle: ön kontrol skoru 75/100; 3 düzeltilecek, 6 iyileştirilebilecek ve 10 sorunsuz madde var. Düzeltilecekler (`DÜZELTİN`): eksik güvenlik başlıkları, meta açıklama ve ana başlık (H1). İyileştirilebilecekler (`İYİLEŞTİRİN`): eksik site haritası ve asıl adres (canonical).

## Sınırlar ve gizlilik

- Çok sayıda kontrol istenirse API `429` ve `{"error":"rate_limited"}` döndürür. Kesin sınır yayımlanmamıştır; bir süre bekleyip yeniden deneyin, betiği döngüde çalıştırmayın.
- Kısa süre içinde aynı site ve tür yeniden istenirse önceki sonuç dönebilir. Sonucun zamanı `checked_at` alanındadır.
- Sonuç sayfasını bağlantıyı bilen herkes açabilir. Gizli tutmanız gereken alan adlarını göndermeyin.
- Radarwardbot robots.txt kurallarına uyar. Site izin vermiyorsa `site` kontrolü `robots_blocked` ile biter.

## Tek seferlik kontrol ve 7/24 izleme

| | Bu skill (ücretsiz) | Radarward paketleri |
| --- | --- | --- |
| Ne zaman çalışır? | Siz istediğinizde, bir kez | Takvimine göre 7/24, siz başlatmadan |
| Neye bakar? | Ana sayfa ve birkaç açık dosya | Sitenizin taranan bütün sayfaları |
| Site kapanırsa? | Uyarı göndermez | Art arda kontrolle doğrular ve uyarır |
| Sorun bulursa? | En önemli bulguları gösterir | Kanıtı, etkilenen adresleri ve çözümü yazar |
| Geçmiş | Tek bir sonuç sayfası | Skor geçmişi, değişiklikler ve raporlar |

Paketler ve güncel fiyatlar: [radarward.com/fiyatlandirma](https://radarward.com/fiyatlandirma)

## İlgili repolar

- [radarward-mcp](https://github.com/Radarwardbot/radarward-mcp): İzlenen sitelerinizi yapay zekâ asistanınıza bağlayın; okuma ve yazma araçları vardır (Pro ve üzeri). Eski anahtarlar salt okunur kalır; yazma için okuma ve yazma erişimli anahtar gerekir.
- [radarward-examples](https://github.com/Radarwardbot/radarward-examples): curl, Node.js, Python ve GitHub Actions örnekleri.
- [radarward-check](https://github.com/Radarwardbot/radarward-check): Tek seferlik site kontrolü için ücretsiz, açık kaynaklı komut satırı aracı ve GitHub Action.
- [awesome-website-monitoring](https://github.com/Radarwardbot/awesome-website-monitoring): Teknik SEO ve web sitesi izleme araçları ile kaynaklarının seçilmiş listesi.

## Lisans

[MIT](LICENSE). Lisans bu repodaki dosyaları kapsar; Radarward hizmeti ve markası [kullanım koşullarına](https://radarward.com/yasal/kullanim-kosullari) tabidir.
