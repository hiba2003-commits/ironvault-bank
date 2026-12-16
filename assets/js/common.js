/* =========================================================
   IronVault Bank — shared helpers, fake data, layout pieces
   IronVault Bank is FICTIONAL. Everything here is fake and
   runs only in your browser.
   ========================================================= */
(function () {
  "use strict";

  var uid = 0;
  /* ---------- Original logo: a shield with a vault dial ---------- */
  function logo(opts) {
    opts = opts || {};
    var id = "ivg" + (uid++);
    var dial = "";
    for (var i = 0; i < 24; i++) {
      var a = (i * 15) * Math.PI / 180, r1 = 38, r2 = i % 2 ? 42 : 45;
      dial += '<line x1="' + (100 + r1 * Math.cos(a)).toFixed(1) + '" y1="' + (104 + r1 * Math.sin(a)).toFixed(1) +
        '" x2="' + (100 + r2 * Math.cos(a)).toFixed(1) + '" y2="' + (104 + r2 * Math.sin(a)).toFixed(1) + '"/>';
    }
    return (
      '<svg viewBox="0 0 200 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="IronVault Bank logo"' + (opts.cls ? ' class="' + opts.cls + '"' : "") + ">" +
      "<defs>" +
      '<linearGradient id="' + id + 'g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe07a"/><stop offset=".5" stop-color="#f5b700"/><stop offset="1" stop-color="#b87800"/></linearGradient>' +
      '<linearGradient id="' + id + 'd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c2944"/><stop offset="1" stop-color="#0a1020"/></linearGradient>' +
      "</defs>" +
      '<path d="M100 6 L184 36 V104 C184 160 146 196 100 214 C54 196 16 160 16 104 V36 Z" fill="url(#' + id + 'g)"/>' +
      '<path d="M100 20 L171 45 V104 C171 152 139 182 100 198 C61 182 29 152 29 104 V45 Z" fill="url(#' + id + 'd)"/>' +
      '<g class="dial">' +
      '<circle cx="100" cy="104" r="50" fill="none" stroke="url(#' + id + 'g)" stroke-width="5"/>' +
      '<g stroke="#f5b700" stroke-width="2.4" stroke-linecap="round" opacity=".85">' + dial + "</g>" +
      "</g>" +
      '<g stroke="url(#' + id + 'g)" stroke-width="7" stroke-linecap="round">' +
      '<line x1="100" y1="104" x2="100" y2="72"/><line x1="100" y1="104" x2="127.7" y2="120"/><line x1="100" y1="104" x2="72.3" y2="120"/></g>' +
      '<circle cx="100" cy="104" r="15" fill="url(#' + id + 'g)"/>' +
      '<circle cx="100" cy="101" r="4.2" fill="#0a1020"/><path d="M97.6 103 h4.8 l1.4 9 h-7.6 z" fill="#0a1020"/>' +
      "</svg>"
    );
  }

  /* ---------- Fake users (all invented) ---------- */
  var USERS = [
    { id: 1001, username: "ahmad", name: "Ahmad", password: "ahmad2024", balance: 3250.0,
      tx: [["Monthly salary", +1200], ["Supermarket", -86.4], ["Electricity bill", -42.5]] },
    { id: 1002, username: "hiba", name: "Hiba", password: "Vault#2026", balance: 1480.75,
      tx: [["Transfer from Duaa", +150], ["University bookstore", -23.0], ["Morning coffee", -3.5]] },
    { id: 1003, username: "duaa", name: "Duaa", password: "123456", balance: 5920.1,
      tx: [["Bonus", +500], ["Transfer to Hiba", -150], ["Internet plan", -25]] },
    { id: 1004, username: "omar", name: "Omar", password: "123456", balance: 760.0,
      tx: [["Allowance", +100], ["Falafel restaurant", -6.25]] },
    { id: 1005, username: "sara", name: "Sara", password: "sunshine", balance: 12300.0,
      tx: [["Car sale", +9000], ["Insurance", -310]] }
  ];

  function freshUsers() { return JSON.parse(JSON.stringify(USERS)); }
  function byId(list, id) { for (var i = 0; i < list.length; i++) if (String(list[i].id) === String(id)) return list[i]; return null; }
  function byName(list, u) { for (var i = 0; i < list.length; i++) if (list[i].username === u) return list[i]; return null; }

  function money(n) {
    var s = Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return (n < 0 ? "-" : "") + s + " JOD";
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function el(html) { var t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; }
  function nowTime() { var d = new Date(); return d.toTimeString().slice(0, 8); }

  /* ---------- Page shell: banner, header, footer ---------- */
  function shell(active) {
    var banner = document.getElementById("banner");
    if (banner) {
      banner.className = "demo-banner";
      banner.innerHTML =
        "⚠️ <strong>INTENTIONALLY VULNERABLE TRAINING DEMO</strong> — IronVault Bank is fictional. All names, accounts and balances are fake, and nothing connects to a real system.";
    }
    var header = document.getElementById("header");
    if (header) {
      header.className = "site-header";
      var links = [
        ["index.html", "home", "Home"],
        ["lab.html?v=A01", "labs", "Attack Lab"],
        ["fixes.html", "fixes", "How to Fix"]
      ];
      header.innerHTML =
        '<nav class="nav" aria-label="Main">' +
        '<a class="brand" href="index.html">' + logo() +
        "<div><b>IRONVAULT</b><span>Bank · OWASP Top 10 Lab</span></div></a>" +
        '<div class="nav-links">' +
        links.map(function (l) {
          return '<a href="' + l[0] + '"' + (l[1] === active ? ' class="active" aria-current="page"' : "") + ">" + l[2] + "</a>";
        }).join("") +
        "</div></nav>";
    }
    var footer = document.getElementById("footer");
    if (footer) {
      footer.className = "site-footer";
      footer.innerHTML =
        '<div class="mark">' + logo() + "IronVault Bank</div>" +
        "<div>A university security project on the <b>OWASP Top 10:2025</b> in banking systems.</div>" +
        "<div>IronVault Bank is fictional and not affiliated with any real bank. Never test a system you don't have written permission to test.</div>";
    }
  }

  window.KB = {
    logo: logo,
    USERS: USERS,
    freshUsers: freshUsers,
    byId: byId,
    byName: byName,
    money: money,
    esc: esc,
    el: el,
    nowTime: nowTime,
    shell: shell
  };
})();
