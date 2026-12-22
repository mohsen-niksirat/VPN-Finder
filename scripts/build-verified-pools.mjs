import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn, execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const execFileAsync = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'data', 'pools');

const P_VLESS = 'vless' + '://';
const P_VMESS = 'vmess' + '://';
const P_TROJAN = 'trojan' + '://';
const P_SS = 'ss' + '://';
const P_HY2 = 'hysteria2' + '://';
const P_HY2_SHORT = 'hy2' + '://';

const FEEDS = [
  // Existing verified feeds
  { name: 'XrayCollector-VLESS', url: 'https://raw.githubusercontent.com/justVisiting992/xray-Config-Collector/main/vless_iran.txt', b64: false, limit: 80, verified: true },
  { name: 'XrayCollector-HY2', url: 'https://raw.githubusercontent.com/justVisiting992/xray-Config-Collector/main/hy2_iran.txt', b64: false, limit: 40, verified: true },
  { name: 'XrayCollector-Trojan', url: 'https://raw.githubusercontent.com/justVisiting992/xray-Config-Collector/main/trojan_iran.txt', b64: false, limit: 40, verified: true },
  { name: 'XrayCollector-VMess', url: 'https://raw.githubusercontent.com/justVisiting992/xray-Config-Collector/main/vmess_iran.txt', b64: false, limit: 35, verified: true },
  { name: 'Radikal-Top100', url: 'https://raw.githubusercontent.com/0xRadikal/Free-v2ray-Configs/main/top100.txt', b64: false, limit: 60, verified: true },
  { name: 'Radikal-Fast', url: 'https://raw.githubusercontent.com/0xRadikal/Free-v2ray-Configs/main/fast/configs.txt', b64: false, limit: 80, verified: true },
  { name: 'F0rc3Run', url: 'https://raw.githubusercontent.com/F0rc3Run/F0rc3Run/refs/heads/main/Best-Results/proxies.txt', b64: false, limit: 40, verified: false },
  { name: 'mahdibland', url: 'https://raw.githubusercontent.com/mahdibland/V2RayAggregator/master/Eternity', b64: true, limit: 30, verified: false },
  // Curated live feeds from Rawline backup
  { name: 'Shatak-All', url: 'https://raw.githubusercontent.com/ShatakVPN/ConfigForge-V2Ray/main/configs/all.txt', b64: false, limit: 80, verified: false },
  { name: 'Shatak-US', url: 'https://raw.githubusercontent.com/ShatakVPN/ConfigForge-V2Ray/main/configs/us/all.txt', b64: false, limit: 60, verified: false },
  { name: 'Mosifree-Reality', url: 'https://raw.githubusercontent.com/Mosifree/-FREE2CONFIG/refs/heads/main/Reality', b64: false, limit: 60, verified: false },
  { name: '10ium-USA', url: 'https://raw.githubusercontent.com/10ium/ScrapeAndCategorize/refs/heads/main/output_configs/USA.txt', b64: false, limit: 60, verified: false },
  { name: 'SoliSpirit-VLESS', url: 'https://raw.githubusercontent.com/SoliSpirit/SolVPN/main/Protocols/vless.txt', b64: false, limit: 50, verified: false },
  { name: 'WhiteDNS', url: 'https://raw.githubusercontent.com/iampedii/whitedns-sub/refs/heads/main/base64.txt', b64: true, limit: 40, verified: false },
  { name: 'ShadowException', url: 'https://raw.githubusercontent.com/ShadowException/VPN/refs/heads/main/configs/VPN-cat', b64: false, limit: 40, verified: false },
  { name: 'AutoVPN-V2', url: 'https://raw.githubusercontent.com/acymz/AutoVPN/refs/heads/main/data/V2.txt', b64: true, limit: 40, verified: false },
  { name: 'AetrisVPN', url: 'https://raw.githubusercontent.com/flaafix/AetrisVPN/refs/heads/main/AetrisVPN.txt', b64: false, limit: 60, verified: false },
  { name: 'AetrisVPN-Black', url: 'https://raw.githubusercontent.com/flaafix/AetrisVPN-black-list/refs/heads/main/configs.txt', b64: false, limit: 50, verified: false },
  { name: 'AetrisVPN-White', url: 'https://raw.githubusercontent.com/flaafix/AetrisVPN-white-list-lite/refs/heads/main/AetrisVPN.txt', b64: false, limit: 40, verified: false },
  { name: 'CAA-V2ray', url: 'https://raw.githubusercontent.com/CAA-Family/CAA_V2ray/main/All-Configs', b64: false, limit: 60, verified: false },
  { name: 'Kort-White', url: 'https://raw.githubusercontent.com/kort0881/vpn-checker-backend/main/checked/RU_Best/ru_white_all_part3.txt', b64: false, limit: 50, verified: false },
  { name: 'Mosifree-SS', url: 'https://raw.githubusercontent.com/Mosifree/-FREE2CONFIG/refs/heads/main/SS', b64: false, limit: 40, verified: false },
  { name: 'Enzonic-VLESS', url: 'https://cfnew-nimbus4576.enzonic.dev/8a7e9ce8-df98-4136-97eb-d17c8c6d9b52/sub', b64: true, limit: 50, verified: false },
  { name: 'Kingo-VPN', url: 'https://raw.githubusercontent.com/kingowow/Kingo-vpn/main/merged_config.txt', b64: false, limit: 80, verified: false },
  { name: 'Sub-MWRI', url: 'https://raw.githubusercontent.com/khode-mwri/Sub-MWRI/subs/all.txt', b64: false, limit: 80, verified: false },
  { name: 'ShellShift-VLESS', url: 'https://raw.githubusercontent.com/tuftytech/ShellShift/subs/sub_vless.txt', b64: false, limit: 80, verified: false },
  { name: 'ShellShift-HY2', url: 'https://raw.githubusercontent.com/tuftytech/ShellShift/subs/sub_hy2.txt', b64: false, limit: 30, verified: false },
  { name: 'SplateVPN', url: 'https://raw.githubusercontent.com/splatedk-web/vless-splate-configs-country/refs/heads/main/subscriptions/vless.txt', b64: false, limit: 50, verified: false },
  { name: 'MyAppVPN', url: 'https://cdn.jsdelivr.net/gh/indelingDanil/MyAppVPN-subs@output/vless.txt', b64: false, limit: 60, verified: false },
  { name: 'SabkiVPN', url: 'https://raw.githubusercontent.com/kilib1k/Sabkivpnfree/main/subscription.txt', b64: false, limit: 80, verified: false },
  { name: 'Bounty-VPN', url: 'https://raw.githubusercontent.com/grisha-seleznev/free-vless-keys-russia/main/sub.txt', b64: false, limit: 80, verified: true },
  { name: 'Mega-VPN', url: 'https://raw.githubusercontent.com/Andrejewild/happ-v2rayng-configs/main/sub.txt', b64: false, limit: 25, verified: false },
  { name: 'PattN-Top100', url: 'https://raw.githubusercontent.com/mani-moh/pattn/master/subs/top100.txt', b64: false, limit: 60, verified: true },
  { name: 'PattN-Lite500', url: 'https://raw.githubusercontent.com/mani-moh/pattn/master/subs/lite500.txt', b64: false, limit: 100, verified: true },
  { name: 'Lantern-Sub', url: 'https://lantern-sub.moohm33ab-mhbi.workers.dev/sub', b64: false, limit: 20, verified: true },
  { name: 'TGParse-VLESS', url: 'https://raw.githubusercontent.com/Surfboardv2ray/TGParse/main/splitted/vless', b64: true, limit: 80, verified: false },
  { name: 'HosseinKoofi-IR', url: 'https://raw.githubusercontent.com/HosseinKoofi/GO_V2rayCollector/main/mixed_iran.txt', b64: false, limit: 80, verified: false },
  { name: '10ium-V2Hub3', url: 'https://raw.githubusercontent.com/10ium/V2Hub3/main/merged_base64', b64: true, limit: 80, verified: false },
  { name: '10ium-IR', url: 'https://raw.githubusercontent.com/10ium/base64-encoder/main/encoded/10ium_mixed_iran.txt', b64: true, limit: 80, verified: false },
  { name: 'Argh94-HY2', url: 'https://raw.githubusercontent.com/Argh94/V2RayAutoConfig/refs/heads/main/configs/Hysteria2.txt', b64: false, limit: 50, verified: false },
  { name: 'Argh94-DE', url: 'https://raw.githubusercontent.com/Argh94/V2RayAutoConfig/refs/heads/main/configs/Germany.txt', b64: false, limit: 80, verified: false },
  { name: 'kobabi', url: 'https://raw.githubusercontent.com/liketolivefree/kobabi/main/sub.txt', b64: false, limit: 60, verified: false },
  { name: 'roosterkid', url: 'https://raw.githubusercontent.com/roosterkid/openproxylist/main/V2RAY_BASE64.txt', b64: true, limit: 40, verified: false },
  { name: 'MhdiTaheri', url: 'https://raw.githubusercontent.com/MhdiTaheri/V2rayCollector_Py/refs/heads/main/sub/Mix/mix.txt', b64: false, limit: 60, verified: false },
  { name: 'ndsphonemy', url: 'https://raw.githubusercontent.com/ndsphonemy/proxy-sub/refs/heads/main/speed.txt', b64: false, limit: 60, verified: false },
];

const NON_COUNTRY_CODES = new Set(['XX', 'WS', 'SS', 'IP', 'UP', 'OK', 'TX', 'RX', 'CF']);
const BLOCKED_EXIT_COUNTRIES = new Set(['IR', 'CN', 'HK', 'RU', 'BY']);
const CALL_COUNTRIES = new Set(['DE', 'NL', 'FI', 'FR', 'CH', 'GB', 'SE', 'TR', 'AE']);
const DUMMY_HOST_RE = /^(?:127\.|0\.0\.0\.0|localhost|10\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.)/i;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SAFE_SS_CIPHERS = new Set(['aes-128-gcm', 'aes-256-gcm', 'chacha20-poly1305', 'chacha20-ietf-poly1305', 'xchacha20-poly1305', 'xchacha20-ietf-poly1305']);
const SAFE_FPS = new Set(['chrome', 'firefox', 'safari', 'ios', 'android', 'edge', '360', 'qq', 'random', 'randomized']);

function fromB64(b64) {
  return Buffer.from(String(b64 || '').replace(/\s+/g, ''), 'base64').toString('utf8');
}

function toB64(str) {
  return Buffer.from(str, 'utf8').toString('base64');
}

function extractCountryFromText(text) {
  if (!text) return '';
  let decoded = String(text);
  try {
    decoded = decodeURIComponent(decoded);
  } catch {
    // keep raw
  }
  const chars = Array.from(decoded);
  for (let i = 0; i < chars.length - 1; i += 1) {
    const c1 = chars[i].codePointAt(0);
    const c2 = chars[i + 1].codePointAt(0);
    if (c1 >= 0x1f1e6 && c1 <= 0x1f1ff && c2 >= 0x1f1e6 && c2 <= 0x1f1ff) {
      return String.fromCharCode(65 + (c1 - 0x1f1e6), 65 + (c2 - 0x1f1e6));
    }
  }
  for (const m of decoded.matchAll(/\b([A-Z]{2})\b/g)) {
    if (!NON_COUNTRY_CODES.has(m[1])) return m[1];
  }
  return '';
}

function detectProto(uri) {
  if (uri.startsWith(P_VLESS)) return 'VLESS';
  if (uri.startsWith(P_VMESS)) return 'VMESS';
  if (uri.startsWith(P_TROJAN)) return 'TROJAN';
  if (uri.startsWith(P_SS)) return 'SS';
  if (uri.startsWith(P_HY2) || uri.startsWith(P_HY2_SHORT)) return 'HY2';
  return '';
}

function extractEndpointKey(uri) {
  if (uri.startsWith(P_VMESS)) {
    try {
      const json = JSON.parse(fromB64(uri.slice(P_VMESS.length)));
      if (json?.add && json?.port) return `vmess:${String(json.add).toLowerCase()}:${json.port}`;
    } catch {
      return null;
    }
    return null;
  }
  const m = /^([a-z0-9]+):\/\/(?:[^@]+@)?(\[[^\]]+\]|[^/?#:]+):(\d+)/i.exec(uri);
  if (!m) return null;
  const scheme = m[1].toLowerCase() === 'hy2' ? 'hysteria2' : m[1].toLowerCase();
  return `${scheme}:${m[2].toLowerCase()}:${m[3]}`;
}

function isUsableUri(uri, cc) {
  if (!uri || uri.includes('00000000-0000-0000-0000-000000000000')) return false;
  const dk = extractEndpointKey(uri);
  if (!dk) return false;
  const firstColon = dk.indexOf(':');
  const lastColon = dk.lastIndexOf(':');
  if (firstColon === -1 || lastColon <= firstColon) return false;
  const host = dk.slice(firstColon + 1, lastColon);
  if (!host || DUMMY_HOST_RE.test(host)) return false;
  if (cc && BLOCKED_EXIT_COUNTRIES.has(cc)) return false;
  if (uri.startsWith(P_VLESS) && !/[?&]security=(?:reality|tls)\b/i.test(uri)) return false;
  if (uri.toLowerCase().includes('security=reality') && !/[?&]pbk=[^&#]+/i.test(uri)) return false;
  return true;
}

function buildStreamSettings({ net = 'tcp', security = 'none', sni = '', fp = 'chrome', pbk = '', sid = '', spx = '/', host = '', pathStr = '/', serviceName = '', alpn = '', mode = '' }) {
  const stream = { network: net || 'tcp' };
  if (security === 'reality') {
    stream.security = 'reality';
    stream.realitySettings = {
      serverName: sni || host || '',
      fingerprint: fp || 'chrome',
      publicKey: pbk,
      shortId: sid || '',
      spiderX: spx || '/',
    };
  } else if (security === 'tls') {
    stream.security = 'tls';
    stream.tlsSettings = {
      serverName: sni || host || undefined,
      allowInsecure: true,
      fingerprint: fp || 'chrome',
      ...(alpn ? { alpn: alpn.split(',').map(s => s.trim()).filter(Boolean) } : {}),
    };
  }

  if (net === 'ws') {
    stream.wsSettings = {
      path: pathStr || '/',
      ...(host ? { headers: { Host: host } } : {}),
    };
  } else if (net === 'grpc') {
    stream.grpcSettings = {
      serviceName: serviceName || '',
      multiMode: mode === 'multi',
    };
  } else if (net === 'xhttp' || net === 'splithttp') {
    stream.network = 'xhttp';
    stream.xhttpSettings = {
      path: pathStr || '/',
      ...(host ? { host } : {}),
      ...(mode ? { mode } : {}),
    };
  } else if (net === 'httpupgrade') {
    stream.httpupgradeSettings = {
      path: pathStr || '/',
      ...(host ? { host } : {}),
    };
  }
  return stream;
}

function parseUriToXrayOutbound(uri, tag) {
  try {
    if (uri.startsWith(P_VMESS)) {
      const j = JSON.parse(fromB64(uri.slice(P_VMESS.length)));
      if (!j?.add || !j?.port || !j?.id) return null;
      if (!UUID_RE.test(String(j.id)) || j.tls !== 'tls') return null;
      return {
        tag,
        protocol: 'vmess',
        settings: {
          vnext: [{
            address: String(j.add),
            port: Number(j.port),
            users: [{ id: String(j.id), alterId: Number(j.aid || 0), security: j.scy || 'auto' }],
          }],
        },
        streamSettings: buildStreamSettings({
          net: j.net || 'tcp',
          security: j.tls === 'tls' ? 'tls' : 'none',
          sni: j.sni || j.host || '',
          host: j.host || '',
          pathStr: j.path || '/',
          serviceName: j.path || '',
        }),
      };
    }

    const u = new URL(uri);
    const scheme = u.protocol.replace(':', '').toLowerCase();
    const port = Number(u.port || 443);
    const host = u.hostname.replace(/^\[|\]$/g, '');
    const q = u.searchParams;

    if (scheme === 'vless') {
      const id = decodeURIComponent(u.username || '');
      if (!id || !UUID_RE.test(id)) return null;
      const security = (q.get('security') || 'none').toLowerCase();
      if (security !== 'reality' && security !== 'tls') return null;
      const pbk = q.get('pbk') || '';
      const sni = q.get('sni') || '';
      const sid = q.get('sid') || '';
      if (security === 'reality') {
        if (!/^[A-Za-z0-9_-]{42,45}=*$/.test(pbk)) return null;
        if (!sni) return null;
        if (!/^[0-9a-fA-F]{0,16}$/.test(sid) || sid.length % 2 !== 0) return null;
      }
      const net = (q.get('type') || 'tcp').toLowerCase();
      const rawFlow = q.get('flow') || '';
      const flow = net === 'tcp' && (security === 'reality' || security === 'tls') ? rawFlow : '';
      const rawFp = (q.get('fp') || '').toLowerCase();
      const fp = SAFE_FPS.has(rawFp) ? rawFp : 'chrome';
      return {
        tag,
        protocol: 'vless',
        settings: {
          vnext: [{
            address: host,
            port,
            users: [{
              id,
              encryption: q.get('encryption') || 'none',
              ...(flow ? { flow } : {}),
            }],
          }],
        },
        streamSettings: buildStreamSettings({
          net,
          security,
          sni,
          fp,
          pbk,
          sid,
          spx: q.get('spx') || '/',
          host: q.get('host') || '',
          pathStr: q.get('path') || '/',
          serviceName: q.get('serviceName') || '',
          alpn: q.get('alpn') || '',
          mode: q.get('mode') || '',
        }),
      };
    }

    if (scheme === 'trojan') {
      const password = decodeURIComponent(u.username || '');
      if (!password) return null;
      const security = (q.get('security') || 'tls').toLowerCase();
      const net = (q.get('type') || 'tcp').toLowerCase();
      return {
        tag,
        protocol: 'trojan',
        settings: {
          servers: [{ address: host, port, password }],
        },
        streamSettings: buildStreamSettings({
          net,
          security,
          sni: q.get('sni') || host,
          fp: q.get('fp') || 'chrome',
          host: q.get('host') || '',
          pathStr: q.get('path') || '/',
          serviceName: q.get('serviceName') || '',
          alpn: q.get('alpn') || '',
        }),
      };
    }

    if (scheme === 'ss') {
      let userinfo = decodeURIComponent(u.username || '');
      let method = '';
      let password = '';
      if (u.password) {
        method = userinfo;
        password = decodeURIComponent(u.password);
      } else {
        const decoded = fromB64(userinfo);
        const colon = decoded.indexOf(':');
        if (colon === -1) return null;
        method = decoded.slice(0, colon);
        password = decoded.slice(colon + 1);
      }
      if (!method || !password || !SAFE_SS_CIPHERS.has(method.toLowerCase())) return null;
      return {
        tag,
        protocol: 'shadowsocks',
        settings: {
          servers: [{ address: host, port, method, password }],
        },
      };
    }
  } catch {
    return null;
  }
  return null;
}

async function fetchAllFeeds() {
  const all = [];
  await Promise.all(FEEDS.map(async (f) => {
    try {
      const res = await fetch(f.url, { signal: AbortSignal.timeout(10000) });
      if (!res.ok) return;
      let body = await res.text();
      if (f.b64) {
        try { body = fromB64(body); } catch { return; }
      }
      const lines = body.split(/\r?\n/);
      let count = 0;
      for (const raw of lines) {
        if (count >= f.limit) break;
        const line = raw.trim().replace(/&amp;/g, '&');
        if (!line || line.startsWith('#')) continue;
        const proto = detectProto(line);
        if (!proto) continue;
        let cc = '';
        if (line.startsWith(P_VMESS)) {
          try {
            const j = JSON.parse(fromB64(line.slice(P_VMESS.length)));
            cc = extractCountryFromText(j?.ps || '');
          } catch { continue; }
        } else {
          const hIdx = line.indexOf('#');
          if (hIdx !== -1) cc = extractCountryFromText(line.slice(hIdx + 1));
        }
        if (!isUsableUri(line, cc)) continue;
        all.push({ uri: line, cc, proto, verified: f.verified });
        count += 1;
      }
    } catch {
      // skip failing feed
    }
  }));
  return all;
}

async function testProxyCurl(port, url, timeoutSec) {
  try {
    const { stdout } = await execFileAsync('curl', [
      '-sS', '-o', os.platform() === 'win32' ? 'NUL' : '/dev/null',
      '-w', '%{http_code} %{time_total} %{redirect_url}',
      '--max-time', String(timeoutSec),
      '-x', `http://127.0.0.1:${port}`,
      url,
    ], { timeout: (timeoutSec + 2) * 1000 });
    const parts = stdout.trim().split(' ');
    const code = Number(parts[0] || 0);
    const timeMs = Math.round(Number(parts[1] || 0) * 1000);
    const redir = parts.slice(2).join(' ').toLowerCase();
    return { code, timeMs, redir };
  } catch {
    return { code: 0, timeMs: 9999, redir: '' };
  }
}

async function testProxyDownload(port, url, timeoutSec) {
  try {
    const { stdout } = await execFileAsync('curl', [
      '-sS', '-o', os.platform() === 'win32' ? 'NUL' : '/dev/null',
      '-w', '%{http_code} %{size_download} %{time_total}',
      '--max-time', String(timeoutSec),
      '-x', `http://127.0.0.1:${port}`,
      url,
    ], { timeout: (timeoutSec + 2) * 1000 });
    const parts = stdout.trim().split(' ');
    return {
      code: Number(parts[0] || 0),
      bytes: Number(parts[1] || 0),
      timeMs: Math.round(Number(parts[2] || 0) * 1000),
    };
  } catch {
    return { code: 0, bytes: 0, timeMs: 9999 };
  }
}

async function testBatchWithXray(xrayBin, batch, basePort = 18000) {
  const inbounds = [];
  const outbounds = [];
  const rules = [];
  const validItems = [];

  for (let i = 0; i < batch.length; i += 1) {
    const item = batch[i];
    const tag = `out_${i}`;
    const inTag = `in_${i}`;
    const ob = parseUriToXrayOutbound(item.uri, tag);
    if (!ob) continue;
    const port = basePort + validItems.length;
    inbounds.push({
      tag: inTag,
      listen: '127.0.0.1',
      port,
      protocol: 'http',
    });
    outbounds.push(ob);
    rules.push({ type: 'field', inboundTag: [inTag], outboundTag: tag });
    validItems.push({ item, port });
  }

  if (validItems.length === 0) return [];

  const cfgPath = path.join(os.tmpdir(), `xray-pool-${Date.now()}-${Math.random().toString(36).slice(2)}.json`);
  const writeCfg = (items) => {
    fs.writeFileSync(cfgPath, JSON.stringify({
      log: { loglevel: 'none' },
      inbounds: items.map((x) => x.inbound),
      outbounds: items.map((x) => x.outbound),
      routing: { rules: items.map((x) => x.rule) },
    }));
  };

  let entries = validItems.map(({ item, port }, idx) => ({
    item,
    port,
    inbound: inbounds[idx],
    outbound: outbounds[idx],
    rule: rules[idx],
  }));

  writeCfg(entries);
  try {
    await execFileAsync(xrayBin, ['run', '-test', '-c', cfgPath], { timeout: 4000 });
  } catch {
    const filtered = [];
    for (const e of entries) {
      writeCfg([e]);
      try {
        await execFileAsync(xrayBin, ['run', '-test', '-c', cfgPath], { timeout: 2500 });
        filtered.push(e);
      } catch {
        // skip invalid outbound so one bad URI never crashes the whole batch
      }
    }
    entries = filtered;
    if (entries.length === 0) {
      try { fs.unlinkSync(cfgPath); } catch {}
      return [];
    }
    writeCfg(entries);
  }

  const proc = spawn(xrayBin, ['run', '-c', cfgPath], { stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 900));

  const results = [];
  try {
    await Promise.all(entries.map(async ({ item, port }) => {
      const web = await testProxyCurl(port, 'https://www.google.com/generate_204', 6);
      if (web.code !== 204) return;
      const yt = await testProxyCurl(port, 'https://www.youtube.com/generate_204', 6);
      const passYt = yt.code === 204;
      let passThroughput = false;
      if (passYt) {
        const dl = await testProxyDownload(port, 'https://speed.cloudflare.com/__down?bytes=65536', 8);
        passThroughput = dl.code === 200 && dl.bytes >= 32768;
      }
      const gem = await testProxyCurl(port, 'https://gemini.google.com/app', 7);
      const gemBlocked = /unsupported|unavailable|country|faq|signin/i.test(gem.redir) && gem.code === 302 && gem.redir.includes('unsupported');
      const passAi = (gem.code === 200 || ((gem.code === 301 || gem.code === 302) && !gemBlocked)) && !/unsupported|unavailable/i.test(gem.redir);
      results.push({
        ...item,
        latencyMs: web.timeMs,
        passWeb: true,
        passYt,
        passThroughput,
        passAi,
      });
    }));
  } finally {
    try { proc.kill('SIGKILL'); } catch {}
    try { fs.unlinkSync(cfgPath); } catch {}
  }
  return results;
}

async function main() {
  const xrayBin = process.env.XRAY_BIN || 'xray';
  const rawItems = await fetchAllFeeds();

  const seen = new Set();
  const deduped = [];
  for (const item of rawItems) {
    const dk = extractEndpointKey(item.uri);
    if (!dk || seen.has(dk)) continue;
    seen.add(dk);
    deduped.push(item);
  }

  // Prioritize verified feeds & Reality/TLS configs before sampling 240 for Xray testing
  deduped.sort((a, b) => Number(b.verified) - Number(a.verified));

  const hy2Items = deduped.filter((x) => x.proto === 'HY2').slice(0, 40);
  const xrayCandidates = deduped.filter((x) => x.proto !== 'HY2').slice(0, 400);

  const testedResults = [];
  const BATCH_SIZE = 20;
  for (let i = 0; i < xrayCandidates.length; i += BATCH_SIZE * 2) {
    const b1 = xrayCandidates.slice(i, i + BATCH_SIZE);
    const b2 = xrayCandidates.slice(i + BATCH_SIZE, i + BATCH_SIZE * 2);
    const pair = await Promise.all([
      b1.length ? testBatchWithXray(xrayBin, b1, 18000) : Promise.resolve([]),
      b2.length ? testBatchWithXray(xrayBin, b2, 18100) : Promise.resolve([]),
    ]);
    testedResults.push(...pair[0], ...pair[1]);
  }

  testedResults.sort((a, b) => a.latencyMs - b.latencyMs);

  const aiUris = testedResults.filter((x) => x.passAi).map((x) => x.uri).slice(0, 150);
  const testedStrict = testedResults
    .filter((x) => x.passYt && x.passThroughput)
    .map((x) => x.uri);

  // Build MCI/DPI-resilient diverse tested.b64:
  // - Exclude plain Shadowsocks (heavily blocked on MCI)
  // - Drop garbage fake SNIs and cap cloudflare.com SNI on Reality to 3
  // - Mix clean VLESS Reality, VLESS WS/gRPC/xhttp+TLS, Trojan TLS, VMess TLS, and Hysteria2
  const BAD_SNI_RE = /(?:fuck\.|rkn|localhost|127\.0\.0\.1)/i;
  const extractSni = (uri) => {
    const m = /[?&]sni=([^&#]+)/i.exec(uri);
    return m ? decodeURIComponent(m[1]).toLowerCase() : '';
  };
  const modernTested = testedResults.filter((x) => {
    if (x.proto === 'SS') return false;
    if (!x.passYt || !x.passThroughput) return false;
    const sni = extractSni(x.uri);
    if (sni && BAD_SNI_RE.test(sni)) return false;
    return true;
  });

  let cfRealityCount = 0;
  const vlessReality = [];
  const vlessTlsOther = [];
  const trojanList = [];
  const vmessList = [];
  for (const x of modernTested) {
    const lower = x.uri.toLowerCase();
    if (x.proto === 'VLESS') {
      if (lower.includes('security=reality')) {
        const sni = extractSni(x.uri);
        if (sni === 'cloudflare.com' || sni === 'www.cloudflare.com') {
          if (cfRealityCount >= 3) continue;
          cfRealityCount += 1;
        }
        if (vlessReality.length < 60) vlessReality.push(x.uri);
      } else if (vlessTlsOther.length < 40) {
        vlessTlsOther.push(x.uri);
      }
    } else if (x.proto === 'TROJAN' && trojanList.length < 25) {
      trojanList.push(x.uri);
    } else if (x.proto === 'VMESS' && vmessList.length < 20) {
      vmessList.push(x.uri);
    }
  }
  const testedUris = Array.from(new Set([
    ...vlessReality,
    ...vlessTlsOther,
    ...trojanList,
    ...hy2Items.slice(0, 25).map((x) => x.uri),
    ...vmessList,
  ])).slice(0, 150);
  const webUris = [
    ...testedResults.map((x) => x.uri),
    ...hy2Items.map((x) => x.uri),
  ].slice(0, 250);
  const callUris = [
    ...hy2Items.map((x) => x.uri),
    ...testedResults.filter((x) => CALL_COUNTRIES.has(x.cc)).map((x) => x.uri),
    ...testedResults.map((x) => x.uri),
  ];
  const callDedup = Array.from(new Set(callUris)).slice(0, 200);
  const allDedup = Array.from(new Set([...aiUris, ...webUris, ...hy2Items.map((x) => x.uri)])).slice(0, 300);

  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(path.join(OUT_DIR, 'ai.b64'), toB64(aiUris.join('\n')));
  fs.writeFileSync(path.join(OUT_DIR, 'tested.b64'), toB64(testedUris.join('\n')));
  fs.writeFileSync(path.join(OUT_DIR, 'web.b64'), toB64(webUris.join('\n')));
  fs.writeFileSync(path.join(OUT_DIR, 'call.b64'), toB64(callDedup.join('\n')));
  fs.writeFileSync(path.join(OUT_DIR, 'all.b64'), toB64(allDedup.join('\n')));
  fs.writeFileSync(path.join(OUT_DIR, 'meta.json'), JSON.stringify({
    updated_at: new Date().toISOString(),
    total_fetched: rawItems.length,
    unique_deduped: deduped.length,
    xray_tested: xrayCandidates.length,
    passed_web: testedResults.length,
    passed_yt_throughput: testedStrict.length,
    passed_ai: aiUris.length,
    tested_only: testedUris.length,
    hy2_kept: hy2Items.length,
    counts: {
      ai: aiUris.length,
      tested: testedUris.length,
      web: webUris.length,
      call: callDedup.length,
      all: allDedup.length,
    },
  }, null, 2));

  console.log('Pool build complete:', {
    fetched: rawItems.length,
    tested: xrayCandidates.length,
    passedWeb: testedResults.length,
    passedAi: aiUris.length,
    hy2: hy2Items.length,
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
