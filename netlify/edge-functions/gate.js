// Shared-password gate for study.tapwell.ie.
// Set SITE_PASSWORD in Netlify → Site configuration → Environment variables.
// Changing the password logs everyone out (the cookie is a hash of it).
// A second password (TRADING_PASSWORD, default "TRADING", any case) still works but is no longer needed: /trading/ is public.
const COOKIE = "ts_auth";
const TCOOKIE = "ts_trade";
const DAYS = 120;
const PUBLIC = new Set(["/favicon.svg", "/apple-touch-icon.png", "/favicon.ico", "/manifest.webmanifest", "/icon-192.png", "/icon-512.png", "/icon-maskable-512.png"]);

async function token(pw) {
  const data = new TextEncoder().encode("tapwell-school:" + pw);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(hash)].map(b => b.toString(16).padStart(2, "0")).join("");
}

function page(error) {
  return new Response(`<!doctype html><html lang="en-IE"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex">
<title>Tapwell Study</title>
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="manifest" href="/manifest.webmanifest">
<meta name="theme-color" content="#7b5cff"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Study">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fredoka:wght@600;700&family=Nunito:wght@600;800&display=swap">
<style>
:root{color-scheme:light;--bg:#7b5cff;--ink:#26233a;--mut:#6c6888;--line:#e7e3f3;--v:#7b5cff;--v3:#5636d6;--no:#f0475f}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;min-height:100dvh;display:grid;place-items:center;background:var(--bg);color:var(--ink);font:16px/1.5 Nunito,system-ui,sans-serif;padding:calc(env(safe-area-inset-top) + 20px) 18px calc(env(safe-area-inset-bottom) + 20px);overflow:hidden;position:relative}
body::before,body::after{content:"";position:absolute;border-radius:50%;background:#fff;opacity:.14}
body::before{width:320px;height:320px;right:-90px;top:-110px}body::after{width:180px;height:180px;left:-60px;bottom:-50px}
form{position:relative;background:#fff;border-radius:28px;padding:28px 24px;width:100%;max-width:380px;display:flex;flex-direction:column;gap:14px;box-shadow:0 8px 0 rgba(38,35,58,.18)}
.logo{display:flex;align-items:center;gap:10px;font:700 24px Fredoka,Nunito,sans-serif;color:var(--v3)}
.logo i{width:40px;height:40px;border-radius:13px;background:var(--v);color:#fff;display:grid;place-items:center;font-style:normal}
h1{margin:4px 0 0;font:600 28px/1.1 Fredoka,Nunito,sans-serif}
p{margin:0;color:var(--mut);font-weight:600}.err{color:var(--no)}
input{font:800 17px Nunito,sans-serif;padding:13px 14px;border-radius:14px;border:2px solid var(--line);background:#fff;color:var(--ink);min-height:50px}
input:focus{outline:3px solid var(--v);outline-offset:1px}
button{font:800 17px Nunito,sans-serif;padding:13px;border-radius:14px;border:2px solid var(--v3);background:var(--v);color:#fff;cursor:pointer;min-height:52px;box-shadow:0 4px 0 var(--v3)}
button:active{transform:translateY(3px);box-shadow:0 1px 0 var(--v3)}
@media (prefers-color-scheme:dark){html:not([data-theme=light]){color-scheme:dark;--bg:#5a41d0;--ink:#efecfb;--mut:#a8a3c4;--line:#353049;--v3:#c9bbff}html:not([data-theme=light]) form,html:not([data-theme=light]) input{background:#1f1c2d}html:not([data-theme=light]) button{border-color:#4a33b8;box-shadow:0 4px 0 #4a33b8}}
html[data-theme=dark]{color-scheme:dark;--bg:#5a41d0;--ink:#efecfb;--mut:#a8a3c4;--line:#353049;--v3:#c9bbff}html[data-theme=dark] form,html[data-theme=dark] input{background:#1f1c2d}html[data-theme=dark] button{border-color:#4a33b8;box-shadow:0 4px 0 #4a33b8}
</style><script>try{var t=JSON.parse(localStorage.getItem("ts.theme"));if(t==="dark"||t==="light")document.documentElement.dataset.theme=t}catch(e){}</script></head><body>
<form method="post" action="/login">
<div class="logo"><i>t</i>tapwell study</div>
<h1>Welcome back</h1>
<p>Enter the password to open the library.</p>
${error ? '<p class="err">That password isn\'t right. Ask whoever sent you the link.</p>' : ""}
<input type="password" name="password" aria-label="Password" placeholder="Password" autocomplete="current-password" required>
<button>Open library</button>
</form></body></html>`, { status: error ? 401 : 200, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
}

export default async (req, context) => {
  const pw = Netlify.env.get("SITE_PASSWORD");
  if (!pw) return context.next(); // no password set: site is open
  const tpw = Netlify.env.get("TRADING_PASSWORD") || "TRADING";

  const url = new URL(req.url);
  if (url.hostname === "school.tapwell.ie") return Response.redirect(`https://study.tapwell.ie${url.pathname}${url.search}`, 301); // old address
  if (PUBLIC.has(url.pathname)) return context.next(); // icons show on the login page too
  const expected = await token(pw);
  const cookies = req.headers.get("cookie") || "";
  const texpected = await token("trading:" + tpw);
  const jar = cookies.split(/;\s*/);
  const has = jar.some(c => c === `${COOKIE}=${expected}`);
  const hasTrade = jar.some(c => c === `${TCOOKIE}=${texpected}`);
  const isTrading = url.pathname === "/trading" || url.pathname.startsWith("/trading/");

  if (url.pathname === "/login" && req.method === "POST") {
    const form = await req.formData();
    const given = String(form.get("password") || "");
    if (given === pw) {
      return new Response(null, { status: 303, headers: {
        location: "/",
        "set-cookie": `${COOKIE}=${expected}; Path=/; Max-Age=${DAYS * 86400}; HttpOnly; Secure; SameSite=Lax`,
      } });
    }
    if (given.trim().toUpperCase() === tpw.toUpperCase()) {
      return new Response(null, { status: 303, headers: {
        location: "/trading/",
        "set-cookie": `${TCOOKIE}=${texpected}; Path=/; Max-Age=${DAYS * 86400}; HttpOnly; Secure; SameSite=Lax`,
      } });
    }
    return page(true);
  }
  if (url.pathname === "/logout") {
    const h = new Headers({ location: "/" });
    for (const c of [COOKIE, TCOOKIE]) h.append("set-cookie", `${c}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`);
    return new Response(null, { status: 303, headers: h });
  }
  if (has) return context.next();
  if (isTrading) return context.next(); // the trading floor and games are public; only the study library needs the password
  if (hasTrade) return isTrading ? context.next() : Response.redirect(new URL("/trading/", url), 302); // trading password only opens /trading/
  return page(false);
};

export const config = { path: "/*" };
