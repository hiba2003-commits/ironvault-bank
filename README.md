# IronVault Bank — OWASP Top 10:2025 Attack Lab

By Hiba Al-Shawish

**An intentionally vulnerable training website that demonstrates the OWASP Top 10:2025 on a fictional bank.**
*Break the bank. Then lock it down.*

> ⚠️ **Training demo only.** IronVault Bank is fictional and not affiliated with any real bank. Its users (Ahmad, Hiba, Duaa, Omar, Sara) and every balance are invented. Everything runs in your browser against fake data; nothing is sent anywhere and no real system is attacked.

## Links

- **Live site:** https://hiba2003-commits.github.io/ironvault-bank/
- **Documentation (PDF):** [docs/IronVault-Bank-Documentation.pdf](docs/IronVault-Bank-Documentation.pdf) · Word version: [docs/IronVault-Bank-Documentation.docx](docs/IronVault-Bank-Documentation.docx)
- **How to Fix:** https://hiba2003-commits.github.io/ironvault-bank/fixes.html
- **Presenter's guide (Arabic):** [PRESENTING_GUIDE.md](PRESENTING_GUIDE.md) · `guide.html`

## What it does

Each lab is a small screen inside the IronVault online banking app with a **Vulnerable / Secure** toggle:

1. Run the attack against the vulnerable build.
2. Read what happened and the real-world banking incident behind it (with sources).
3. Switch to the secure build: the same attack fails.
4. Compare the vulnerable and fixed code on the **How to Fix** page.

| Code | Category | Lab at IronVault | Real-world incident |
|---|---|---|---|
| A01:2025 | Broken Access Control | Change `?id=1002` to `1001` and see Ahmad's account (IDOR) | Citigroup 2011, First American 2019 |
| A02:2025 | Security Misconfiguration | `/admin` with `admin/admin`, exposed `/.env` and `/debug` | Capital One 2019 (OCC fine 2020) |
| A03:2025 | Software Supply Chain Failures | Hijacked third-party script steals card input; SRI blocks it | Equifax 2017, Bybit 2025 |
| A04:2025 | Cryptographic Failures | Base64 / unsalted MD5 passwords cracked vs. PBKDF2 + salt | Robinhood 2019, Equifax 2017 |
| A05:2025 | Injection | SQL injection login bypass + stored XSS in a transfer note | Heartland Payment Systems 2008 |
| A06:2025 | Insecure Design | Negative-amount transfer, no limits, no confirmation | Citibank / Revlon 2020 |
| A07:2025 | Authentication Failures | Brute force on `duaa / 123456`; lockout + MFA | JPMorgan Chase 2014 |
| A08:2025 | Software or Data Integrity Failures | Tampered transfer request; HMAC signature rejects it | Bangladesh Bank 2016 |
| A09:2025 | Security Logging & Alerting Failures | Silent attack vs. structured logs and live alerts | Equifax 2017, Bangladesh Bank 2016 |
| A10:2025 | Mishandling of Exceptional Conditions | Fail-open ATM withdrawal during an outage vs. fail-closed | Bank of Ireland 2023 |

Every incident links to its source on its lab page and in the documentation file.

## Run it

No build, no install, no database.

- Open `index.html` in a modern browser, **or**
- Serve the folder locally (recommended, so Web Crypto is always available):

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

### Publish on GitHub Pages

1. Push these files to the root of a GitHub repository.
2. Repository **Settings → Pages → Build and deployment**: Source **Deploy from a branch**, branch `main`, folder `/ (root)`.
3. After a minute the site is live at https://hiba2003-commits.github.io/ironvault-bank/.

## Structure

```
index.html            Home + the ten vulnerability cards
lab.html              Attack Lab (lab.html?v=A01 … A10, add &mode=secure)
fixes.html            How to Fix each vulnerability (before/after code + checklist)
docs/                 Full documentation as PDF and Word
guide.html            Presenter's guide (Arabic)
PRESENTING_GUIDE.md   Presenter's guide as a Markdown file (Arabic)
assets/css/style.css  Dark navy-and-gold design system (responsive)
assets/img/logo.svg   Original shield-and-vault logo
assets/js/common.js   Fake users, logo, shared layout
assets/js/data.js     Content for the ten categories, incidents and sources
assets/js/labs.js     The ten interactive labs (vulnerable + secure)
assets/js/md5.js      MD5, used only to show why it is weak for passwords
```

## How the simulation works

- Each lab has a tiny in-browser "server" function with a vulnerable and a secure branch.
- **SQL injection** uses a small WHERE-clause evaluator over the fake users table, so real payloads such as `' OR '1'='1' --` behave as they would.
- **XSS** really executes, but inside a sandboxed `iframe`, and only "steals" a fake cookie.
- **PBKDF2-SHA256 (600,000 iterations)** and **HMAC-SHA256** are computed for real with the Web Crypto API. In the demo the HMAC key sits in the page for simplicity; in a real system it stays on the server.

## Ethics

This project is for learning and defense. Testing any real system without the owner's written permission is illegal. The bank, logo, people and data are invented.

## References

- OWASP Top 10:2025 — https://owasp.org/Top10/2025/
- OWASP Cheat Sheet Series — https://cheatsheetseries.owasp.org/
- Incident sources are listed on each lab page and in the documentation file (`docs/`).
