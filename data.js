/* =========================================================
   OWASP Top 10:2025 — content for each lab
   Real-world incidents link to the sources they came from.
   ========================================================= */
window.VULNS = [
  {
    id: "A01", code: "A01:2025", en: "Broken Access Control", icon: "🔓", color: "#ff4d61",
    short: "A user reaches accounts or data they have no right to see.",
    what: "Access control means the server checks, on every request, that this user is allowed to do this action. When the server forgets that check, an attacker only has to change a number in the URL (such as an account ID) to open someone else's account. This flavour is called IDOR: Insecure Direct Object Reference.",
    demo: "You are signed in as Hiba (account 1002). The bank shows whichever account ID is in the URL.",
    try: [
      "In Vulnerable mode, change the ID in the address bar from 1002 to 1001 or 1005 and press Open.",
      "Notice that you can see Ahmad's or Sara's balance and full transaction history, even though you are signed in as Hiba.",
      "Switch to Secure mode and try the same ID: the server answers 403 Forbidden."
    ],
    incident: {
      title: "Citigroup, 2011",
      text: "Attackers logged in to Citigroup's card website with a valid account, then automatically changed the account number in the URL tens of thousands of times and reached the data of about 200,000 customers. In 2019, First American Financial exposed about 885 million financial and real-estate documents because changing a single number in a link opened another person's document, with no login at all.",
      sources: [
        { label: "The Register — Citigroup hack was breathtakingly simple (2011)", url: "https://www.theregister.com/2011/06/14/citigroup_website_hack_simple/" },
        { label: "KrebsOnSecurity — First American Financial leak (2019)", url: "https://krebsonsecurity.com/2019/05/first-american-financial-corp-leaked-hundreds-of-millions-of-title-insurance-records/" }
      ]
    },
    fix: [
      "On every request, the server checks that the requested account belongs to the user in the session.",
      "Deny by default, and allow only what is explicitly permitted.",
      "Never rely on hidden or hard-to-guess IDs alone; random IDs are only an extra layer.",
      "Log rejected access attempts and alert on them."
    ],
    vulnCode: "// ❌ Returns any account that is asked for\nconst account = db.accounts.find(a => a.id == req.query.id);\nreturn account;",
    fixCode: "// ✅ Checks that the account belongs to the session user\nconst account = db.accounts.find(a => a.id == req.query.id);\nif (!account || account.ownerId !== session.userId) {\n  return res.status(403).send('Forbidden');\n}\nreturn account;"
  },
  {
    id: "A02", code: "A02:2025", en: "Security Misconfiguration", icon: "⚙️", color: "#4c8dff",
    short: "The code may be fine, but it runs with default or exposed settings.",
    what: "The code can be good while the way it is deployed is not: default passwords that were never changed, debug mode left on in production so internal details leak, admin pages open to everyone, or config and secret files that anyone can download.",
    demo: "IronVault left its /admin panel open with the default password, and forgot a secrets file (/.env) and a /debug page on the live server.",
    try: [
      "Open /admin and try username admin with password admin.",
      "Open /.env to see exposed (fake) secrets, and /debug to see server internals.",
      "Switch to Secure mode: those pages don't exist publicly and the default account is disabled."
    ],
    incident: {
      title: "Capital One, 2019",
      text: "An attacker abused a misconfigured web application firewall (WAF) in Capital One's cloud setup and reached the data of about 106 million people in the US and Canada. In 2020 the regulator, the OCC, fined the bank $80 million for failing to assess risk properly when it moved its systems to the cloud.",
      sources: [
        { label: "SecurityWeek — Capital One discloses breach impacting 106 million", url: "https://www.securityweek.com/capitalone-discloses-massive-data-breach-106-million-impacted/" },
        { label: "OCC — $80 million civil money penalty against Capital One (2020)", url: "https://occ.gov/news-issuances/news-releases/2020/nr-occ-2020-101.html" }
      ]
    },
    fix: [
      "Change every default password and disable unused accounts.",
      "Turn off debug mode and detailed error messages in production.",
      "Remove pages and files that aren't needed, and never keep secrets in files the web server can serve.",
      "Apply least privilege to cloud services and review configuration automatically and regularly (hardening)."
    ],
    vulnCode: "# ❌ Production settings\nDEBUG=true\nADMIN_USER=admin\nADMIN_PASS=admin\nserve_static('/', include_hidden=True)  # exposes .env",
    fixCode: "# ✅ Hardened settings\nDEBUG=false\nADMIN_PASS=<strong secret from a secrets manager>\nadmin_panel.allow_only(vpn_network, mfa=True)\nserve_static('/public', include_hidden=False)"
  },
  {
    id: "A03", code: "A03:2025", en: "Software Supply Chain Failures", icon: "📦", color: "#f5b700",
    short: "An outdated or hijacked third-party library runs malicious code inside the bank.",
    what: "Modern apps are built from many outside libraries and tools. If one of them is outdated with a known flaw, or gets hijacked at its source and has malicious code added, the bank ends up running that code itself without knowing. In the 2025 edition, the old \"Vulnerable and Outdated Components\" category became part of this wider one.",
    demo: "IronVault's payment page loads a third-party library, vault-charts.js, from an outside CDN with no pinned version and no integrity check (SRI). An attacker has hijacked that library.",
    try: [
      "Type a fake card number into the payment form.",
      "Watch the Attacker panel: every key you type is copied to it.",
      "Look at the dependency table: some libraries are outdated and have known CVEs.",
      "Switch to Secure mode: the browser refuses the file because its hash doesn't match the pinned hash."
    ],
    incident: {
      title: "Equifax, 2017 · Bybit, 2025",
      text: "Attackers breached the credit bureau Equifax through a flaw in the Apache Struts framework that had a fix available two months before the attack; data on 148 million people was exposed. In February 2025, about $1.5 billion was stolen from the Bybit exchange after attackers replaced a JavaScript file in the third-party Safe{Wallet} interface with malicious code that changed the transaction's destination. The FBI attributed the attack to North Korea.",
      sources: [
        { label: "Fortune — GAO report on the Equifax hack (2018)", url: "https://fortune.com/2018/12/10/equifax-hack-lasted-for-76-days-compromised-148-million-people-government-report-says" },
        { label: "FBI IC3 — PSA on the $1.5 billion Bybit theft (2025)", url: "https://www.ic3.gov/PSA/2025/psa250226" },
        { label: "SecurityWeek — details of the Bybit heist (2025)", url: "https://www.securityweek.com/fbi-says-north-korea-hacked-bybit-as-details-of-1-5b-heist-emerge/" }
      ]
    },
    fix: [
      "Keep an inventory of every component (SBOM) and pin versions with a lockfile.",
      "Verify outside files with Subresource Integrity (integrity=\"sha384-...\").",
      "Scan dependencies automatically (for example npm audit, Dependabot) and patch quickly.",
      "Avoid unnecessary libraries, verify package signatures, and protect developer machines and build pipelines."
    ],
    vulnCode: "<!-- ❌ Any version, any content -->\n<script src=\"https://cdn.example/vault-charts@latest/vault-charts.js\"></script>",
    fixCode: "<!-- ✅ Pinned version + integrity hash -->\n<script src=\"https://cdn.example/vault-charts@2.4.1/vault-charts.js\"\n        integrity=\"sha384-oqVuAfXRKap7fdgcCY5uykM6+R9GqQ8K/uxy9rx7HNQlGYl1kPzQho1wx4JwY8wC\"\n        crossorigin=\"anonymous\"></script>"
  },
  {
    id: "A04", code: "A04:2025", en: "Cryptographic Failures", icon: "🔑", color: "#a78bfa",
    short: "Passwords and sensitive data stored in plain text or with weak algorithms.",
    what: "Sensitive data such as passwords and card numbers is stored or sent without enough protection: plain text, Base64 (which is encoding, not encryption), or an old unsalted algorithm like MD5 that ready-made lookup tables crack in seconds.",
    demo: "IronVault's (fake) user table has leaked. See how passwords are stored in each mode.",
    try: [
      "In Vulnerable mode, press Decode Base64, then Crack MD5 with a lookup table.",
      "Notice that Duaa and Omar have exactly the same MD5, because their passwords are identical.",
      "In Secure mode, passwords are stored with PBKDF2-SHA256, a random salt per user and 600,000 iterations, so they can't be reversed and even identical passwords look different.",
      "Type any password in the box to compare the methods yourself."
    ],
    incident: {
      title: "Robinhood, 2019 · Equifax, 2017",
      text: "In 2019 the trading platform Robinhood disclosed that it had stored some users' passwords in plain text in internal systems and asked them to change them. In the Equifax breach, attackers found a file of unencrypted usernames and passwords and used it to move deeper into the network.",
      sources: [
        { label: "TechCrunch — Robinhood stored passwords in plaintext (2019)", url: "https://techcrunch.com/2019/07/24/robinhood-stored-passwords-in-plaintext-so-change-yours-now/" },
        { label: "Fortune — GAO report on the Equifax hack (2018)", url: "https://fortune.com/2018/12/10/equifax-hack-lasted-for-76-days-compromised-148-million-people-government-report-says" }
      ]
    },
    fix: [
      "Hash passwords with a slow, purpose-built algorithm: Argon2id, bcrypt or PBKDF2, with a unique salt per user.",
      "Encrypt all traffic with TLS (HTTPS) and HSTS.",
      "Encrypt sensitive data at rest with properly managed keys, and don't store what you don't need (for example, tokenize card numbers).",
      "Never invent your own crypto; use trusted libraries."
    ],
    vulnCode: "// ❌ Encoding, not encryption — and unsalted MD5\nuser.password = btoa(password);        // Base64\nuser.pass_md5 = md5(password);           // same password = same output",
    fixCode: "// ✅ PBKDF2 with a random salt and many iterations\nconst salt = crypto.getRandomValues(new Uint8Array(16));\nconst hash = await pbkdf2(password, salt, 600000, 'SHA-256');\nuser.password = { salt, hash };"
  },
  {
    id: "A05", code: "A05:2025", en: "Injection", icon: "💉", color: "#27d982",
    short: "User input turns into SQL commands or code that runs in the page.",
    what: "Injection happens when what a user types is pasted straight into a command the system understands, such as an SQL query or an HTML page. The attacker's text then runs as commands: bypassing login (SQL injection) or running code in another victim's browser (XSS).",
    demo: "Two parts: (1) a login that builds an SQL query by string concatenation, against a fake in-browser database; (2) a transfer note rendered as HTML on the recipient's screen.",
    try: [
      "On the login form, press the ready-made payload ' OR '1'='1' -- and then Sign in with any password.",
      "Read the query that was built: the condition is now always true, so you are in as the first user without a password.",
      "In the transfer note, load the attacker payload and press Send. The code runs on the recipient's screen and sends their (fake) cookie to the attacker.",
      "Switch to Secure mode: the query uses parameters and the note is shown as plain text."
    ],
    incident: {
      title: "Heartland Payment Systems, 2008",
      text: "In 2009 the US Department of Justice indicted Albert Gonzalez and two co-conspirators for breaching the payment processor Heartland and other companies with SQL injection attacks and stealing data on more than 130 million credit and debit cards, one of the largest financial data thefts ever.",
      sources: [
        { label: "U.S. Department of Justice — indictment press release (2009)", url: "https://www.justice.gov/opa/pr/alleged-international-hacker-indicted-massive-attack-us-retail-and-banking-networks" }
      ]
    },
    fix: [
      "Use parameterized queries (prepared statements) or an ORM; never concatenate strings into SQL.",
      "Validate input against an allow-list.",
      "Encode output: render user text with textContent, not innerHTML.",
      "Add a Content Security Policy (CSP) and give the database user the least privilege it needs."
    ],
    vulnCode: "// ❌ Direct concatenation\nconst sql = \"SELECT * FROM users WHERE username='\" + u +\n            \"' AND password='\" + p + \"'\";\nnoteDiv.innerHTML = transfer.note;",
    fixCode: "// ✅ Parameters + render as text\nconst sql = 'SELECT * FROM users WHERE username = ? AND password_hash = ?';\ndb.query(sql, [u, hash(p)]);\nnoteDiv.textContent = transfer.note;"
  },
  {
    id: "A06", code: "A06:2025", en: "Insecure Design", icon: "📐", color: "#ff9a3c",
    short: "A flaw in the business logic itself, like accepting a negative transfer.",
    what: "This isn't a bug in one line of code; it's a design flaw. Nobody asked how the feature could be abused. Examples: allowing a negative transfer amount, having no daily limit, or no confirmation step before a large transfer.",
    demo: "IronVault's transfer screen accepts any number and executes it immediately.",
    try: [
      "Transfer -500 from Hiba to Ahmad. What happened to both balances?",
      "Try transferring 50,000 (far more than Hiba's balance).",
      "Switch to Secure mode: business rules reject negative amounts and anything above the balance, and ask for extra confirmation for 500 or more. Transfer 800 twice to see the daily limit (1,200) kick in."
    ],
    incident: {
      title: "Citibank and Revlon, 2020",
      text: "Citibank meant to pay about $7.8 million in interest on behalf of Revlon, but choosing the wrong options in its loan software sent about $893 million to the lenders. Neither the system's design nor the human review step stopped the mistake. A court ruled in 2021 that the bank could not recover about $500 million of it; an appeals court reversed that ruling in 2022.",
      sources: [
        { label: "Al Jazeera — US judge rules on Citi's $900m error (2021)", url: "https://www.aljazeera.com/economy/2021/2/16/900m-gaffe-citigroup-cant-recoup-payout-to-revlon-judge-rules" },
        { label: "Banking Dive — Citi cites human error in $900M transfer (2020)", url: "https://bankingdive.com/news/citi-cites-human-error-in-accidental-900m-transfer/584156" },
        { label: "Loeb & Loeb — Second Circuit reverses the ruling (2022)", url: "https://www.loeb.com/en/insights/publications/2022/10/second-circuit-reverses-ruling-500-million-wire-transfer-paying-off-revlon-loan-returned" }
      ]
    },
    fix: [
      "Threat-model each feature and write abuse cases next to the use cases.",
      "Enforce business rules on the server: amount above zero, within the balance, within the daily limit.",
      "Require confirmation or a second approver (four-eyes) for large amounts, with a clear preview of what will actually happen.",
      "Rate-limit requests and test the business logic, not just the code."
    ],
    vulnCode: "// ❌ Executes any number\nfrom.balance -= amount;\nto.balance += amount;",
    fixCode: "// ✅ Explicit business rules\nif (!(amount > 0)) throw 'Amount must be positive';\nif (amount > from.balance) throw 'Insufficient funds';\nif (todayTotal + amount > DAILY_LIMIT) throw 'Daily limit exceeded';\nif (amount >= 500 && !confirmedTwice) return askForConfirmation();"
  },
  {
    id: "A07", code: "A07:2025", en: "Authentication Failures", icon: "🪪", color: "#2ed3e6",
    short: "Weak passwords, unlimited guessing and no multi-factor authentication.",
    what: "Weak checks on who the user is: allowing passwords like 123456, not stopping repeated guesses (brute force or credential stuffing), no multi-factor authentication (MFA), or sessions that never expire.",
    demo: "An attacker tries a list of the most common passwords against Duaa's account (duaa).",
    try: [
      "Press Start brute-force attack.",
      "In Vulnerable mode, the password 123456 falls after a few tries and the attacker gets in.",
      "In Secure mode, the account locks after 5 wrong tries, and even with the right password a one-time code is sent to the account owner's phone.",
      "Also try setting a new password: Secure mode rejects weak and common ones."
    ],
    incident: {
      title: "JPMorgan Chase, 2014",
      text: "Attackers reached contact data for about 76 million households and 7 million businesses that were JPMorgan Chase customers. According to reports citing investigators, the way in was a single server that never had two-factor authentication turned on, even though the bank's other systems did.",
      sources: [
        { label: "SecurityWeek — JPMorgan hackers compromised server without 2FA (2014)", url: "https://www.securityweek.com/jpmorgan-hackers-compromised-server-unprotected-two-factor-authentication/" }
      ]
    },
    fix: [
      "Multi-factor authentication (MFA) on every system, with no exceptions.",
      "Temporary lockout or growing delays after failed attempts, and monitoring for distributed attacks.",
      "Reject weak and previously breached passwords, and encourage long passphrases.",
      "Use generic error messages that don't reveal whether the username exists, and expire sessions automatically."
    ],
    vulnCode: "// ❌ Unlimited attempts, no MFA\nif (user.password === input) login(user);",
    fixCode: "// ✅ Lock after 5 tries + one-time code\nif (user.failed >= 5) return lockFor(15 * 60);\nif (!verifyPasswordHash(user, input)) { user.failed++; return fail(); }\nreturn requireOtp(user);   // code sent to the phone"
  },
  {
    id: "A08", code: "A08:2025", en: "Software or Data Integrity Failures", icon: "🧾", color: "#5eead4",
    short: "The system trusts data or updates without checking they weren't changed.",
    what: "The system trusts data or software without verifying that it wasn't modified on the way: a transfer request anyone can edit, an unsigned update file, or browser data the server accepts as-is. The fix is digital signatures and integrity checks, with the server as the source of truth.",
    demo: "The transfer request goes from the browser to the server as a JSON object. An interception proxy (like the ones attackers use) pauses the request on the way and lets you edit it.",
    try: [
      "Press Send transfer request (50 JOD to Ahmad).",
      "In the interception proxy, change amount to 5000 and to to 1004, then press Forward.",
      "In Vulnerable mode, the server executes the edited request exactly as received.",
      "In Secure mode, the request is signed with HMAC-SHA256 at the moment Hiba confirms, and the server recomputes the signature and rejects any change."
    ],
    incident: {
      title: "Bangladesh Bank, 2016",
      text: "Attackers planted malware that patched two bytes in the bank's SWIFT software to skip validity checks, then deleted transactions, altered amounts in the database and edited confirmation reports before they were printed. About $101 million was transferred and $81 million of it was lost.",
      sources: [
        { label: "SecurityWeek — custom malware used in $81 million Bangladesh Bank heist (2016)", url: "https://www.securityweek.com/custom-malware-used-81-million-bangladesh-bank-heist/" }
      ]
    },
    fix: [
      "Sign important messages and transactions (digital signature or HMAC) and verify on the server.",
      "Make the server the source of truth: execute what the user confirmed and the server stored, not whatever the browser sends later.",
      "Sign updates and software (code signing) and protect the build and deploy pipeline (CI/CD).",
      "Monitor file integrity and avoid deserializing untrusted data."
    ],
    vulnCode: "// ❌ The server believes whatever arrives\nexecuteTransfer(req.body.to, req.body.amount);",
    fixCode: "// ✅ Verify the signature before executing\nconst expected = hmacSHA256(serverKey, canonical(req.body.data));\nif (!timingSafeEqual(expected, req.body.signature)) return reject();\nexecuteTransfer(req.body.data.to, req.body.data.amount);"
  },
  {
    id: "A09", code: "A09:2025", en: "Security Logging & Alerting Failures", icon: "📡", color: "#c084fc",
    short: "The attack happens, nothing is logged and nobody is alerted.",
    what: "If the system doesn't log important events, such as failed logins and unusual transfers, or logs them without alerting anyone, an attacker can stay inside for weeks unnoticed. The 2025 edition renamed the category to stress alerting, because a log that nobody reads doesn't help.",
    demo: "Run a simulated attack on IronVault: 30 failed logins on Hiba's account, then a successful login from another country, then a large transfer at 3 a.m.",
    try: [
      "Press Run the attack.",
      "In Vulnerable mode, the security dashboard says \"All good\", the log is incomplete, and it even contains passwords in plain text.",
      "In Secure mode, every event is logged with time, user, IP and outcome (no passwords), and the security team gets live alerts."
    ],
    incident: {
      title: "Equifax, 2017 · Bangladesh Bank, 2016",
      text: "Attackers stayed inside Equifax's network for about 76 days without being detected, partly because a security certificate on a traffic-inspection device had expired, so outgoing data wasn't being inspected. At Bangladesh Bank, the malware edited confirmation reports before printing so that staff wouldn't notice the transfers.",
      sources: [
        { label: "Fortune — Equifax hack lasted 76 days (2018)", url: "https://fortune.com/2018/12/10/equifax-hack-lasted-for-76-days-compromised-148-million-people-government-report-says" },
        { label: "SecurityWeek — Bangladesh Bank malware (2016)", url: "https://www.securityweek.com/custom-malware-used-81-million-bangladesh-bank-heist/" }
      ]
    },
    fix: [
      "Log logins, access denials and large transactions, with who, when and from where.",
      "Never log secrets: no passwords and no full card numbers.",
      "Write clear alert rules (for example 10 failed logins in a minute) that reach a person who acts, with a central SIEM.",
      "Protect logs from tampering and keep an incident-response plan the team practises."
    ],
    vulnCode: "// ❌ Incomplete log with secrets, and no alert\nconsole.log('login', username, password);",
    fixCode: "// ✅ Structured log + alert\nlog.security({ event: 'login_failed', user, ip, time });\nif (failuresInLastMinute(user) >= 10) alertSecurityTeam(user, ip);"
  },
  {
    id: "A10", code: "A10:2025", en: "Mishandling of Exceptional Conditions", icon: "💥", color: "#ff6b9a",
    short: "When something breaks, the system fails open and allows what it should block.",
    what: "A new category in 2025. The question is: what does the program do when something unexpected goes wrong, such as a service being down, an empty value or a network timeout? If it fails open, it may allow forbidden actions; if it shows the error details to the user, it may leak internal information.",
    demo: "IronVault's balance service is down right now. Try withdrawing more than your balance.",
    try: [
      "Tick Take the balance service offline.",
      "Withdraw 2,000 from Hiba's account (Hiba's balance is less than that).",
      "In Vulnerable mode, the code ignores the error and approves, then shows the internal stack trace to the customer.",
      "In Secure mode, the system fails closed: it refuses with a polite message and a reference number, and nothing changes."
    ],
    incident: {
      title: "Bank of Ireland, August 2023",
      text: "Because of a \"technical issue\" in Bank of Ireland's systems, some customers could transfer up to €1,000 even beyond their balance and withdraw up to €500 at ATMs. Long queues formed at ATMs and police stepped in. The bank later said the amounts would be taken from customers' accounts.",
      sources: [
        { label: "Fortune — Bank of Ireland 'free money' glitch (2023)", url: "https://fortune.com/2023/08/16/bank-of-ireland-free-money-glitch-lines-at-atms-police-garda-intervention-dublin/" }
      ]
    },
    fix: [
      "Fail closed: when in doubt or on error, refuse the operation.",
      "Handle every error path explicitly, and roll back the whole transaction if any part fails.",
      "Show the user a generic message with a reference number; send the details to the internal log only.",
      "Test failure scenarios on purpose (service outage, timeout, empty values) before launch."
    ],
    vulnCode: "// ❌ Fails open\nlet ok = true;\ntry { ok = balanceService.has(user, amount); } catch (e) { /* ignored */ }\nif (ok) dispense(amount);\n// ...and then shows e.stack to the customer",
    fixCode: "// ✅ Fails closed\ntry {\n  if (!balanceService.has(user, amount)) return deny('Insufficient funds');\n  dispense(amount);\n} catch (e) {\n  const ref = log.error(e);           // details go to the log only\n  return deny('Service unavailable. Reference: ' + ref);\n}"
  }
];
