// Udostępnia grę telefonowi w tej samej sieci Wi-Fi. Uruchamia go „Pixel Fight - telefon.bat”.
// Wysyła tylko pliki gry: index.html, folder js, dźwięki i ikonę. Nic innego z dysku.
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const ROOT = path.join(__dirname, '..'), PORT = +process.env.PORT || 8080;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.wav': 'audio/wav', '.ico': 'image/x-icon' };
const OK = /^\/(index\.html|js\/[\w-]+\.js|assets\/favicon\.ico|assets\/sounds\/[\w-]+\/[\w-]+\.wav)$/;

const server = http.createServer((q, r) => {
  let u = '/'; try { u = decodeURIComponent(q.url.split('?')[0]); } catch (e) { } if (u === '/') u = '/index.html';
  if (q.method !== 'GET' || !OK.test(u)) { r.writeHead(404); return r.end(); }
  fs.readFile(path.join(ROOT, u), (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPES[path.extname(u)], 'Cache-Control': 'no-cache' }); r.end(d); });
});
server.on('error', e => { console.log(e.code === 'EADDRINUSE' ? '\n  Port ' + PORT + ' jest zajęty. Możliwe, że to okno jest już otwarte.' : e.message); process.exitCode = 1; });
server.listen(PORT, () => {
  const ip = Object.entries(os.networkInterfaces()).filter(([n]) => !/vEthernet|VirtualBox|VMware|WSL|Loopback/i.test(n)).flatMap(([, a]) => a).filter(a => a.family === 'IPv4' && !a.internal && !a.address.startsWith('169.254')).map(a => a.address);
  console.log('\n  PIXEL FIGHT NA TELEFONIE\n\n  1. Połącz telefon z tym samym Wi-Fi co komputer.\n  2. Wpisz w Chrome na telefonie:\n');
  for (const a of ip) console.log('       http://' + a + ':' + PORT); if (!ip.length) console.log('       (nie widzę połączenia z siecią)');
  console.log('\n  Jeśli Windows zapyta o zaporę, pozwól na dostęp w sieci prywatnej.\n  Zamknij to okno, żeby zakończyć udostępnianie.\n');
});
