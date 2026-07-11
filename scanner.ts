export interface Threat {
  name: string;
  pkg: string;
  type: string;
  severity: 'critical' | 'warning' | 'info';
  keller?: string;
  line?: number;
  match?: string;
}

const DETECT_PATHS = [
  "/data/data/com.proxy.free","/data/data/com.dripclient.proxy","/data/data/client.by",
  "/data/data/com.aincrad.proxy","/data/data/com.nu.roxinho","/data/data/com.mcdo.mcdonaldss",
  "/data/data/com.lucasqueiroz.fitcal","/data/data/com.netflix.mediaclientxx","/data/adb/modules",
  "/data/adb/magisk","/data/adb/ksu","/data/adb/apatch","/sbin/magisk","/system/bin/magisk",
  "/system/bin/su","/system/xbin/su","/data/adb/modules/vbmetafix","/data/adb/modules/tricky_store",
  "/data/adb/modules/yurikey","/data/adb/modules/TA_utl","/data/adb/modules/snapperf",
  "/data/adb/modules/mtmanager_toggle","/data/adb/modules/cleanerBugReport","/data/adb/ksu/bin",
  "/data/adb/ksu/toolkit","/proc/self/mounts","/proc/self/mountinfo","/data/local/tmp","/data/user_de/0",
  "/sdcard/Android/data/com.proxy.free","/sdcard/Android/data/com.dripclient.proxy","/sdcard/FF",
  "/sdcard/FreeFire","/sdcard/Download","/data/data/com.dts.freefireth","/data/data/com.dts.freefiremax",
  "/data/app/com.proxy.free","/data/app/com.dripclient.proxy","/data/app/client.by",
  "/data/app/com.aincrad.proxy","/data/app/com.nu.roxinho","/data/app/com.mcdo.mcdonaldss",
  "/data/app/com.lucasqueiroz.fitcal","/data/app/com.netflix.mediaclientxx","/data/data/com.termux",
  "/data/data/com.aide.ui","/data/data/bin.mt.plus","/data/data/com.draco.hdtool",
  "/data/data/com.cheat.freefire","/data/data/com.mod.freefire","/data/data/com.hack.freefire",
  "/data/data/com.ffh4x","/data/data/com.ffmod","/data/data/com.ffhack","/data/data/com.fftool",
  "/data/data/com.ffcheat","/data/data/com.ffmenu","/data/data/com.ffinject","/data/data/com.ffscript",
  "/data/data/com.fflua","/data/data/com.ffgg","/data/data/com.ffbr","/data/data/com.ffbrasil",
  "/data/data/com.ffhackbr","/data/data/com.ffmodbr","/data/data/com.ffcheatbr","/data/data/com.ffmenubr",
  "/data/data/com.ffxiter","/data/data/com.ffxite","/data/data/com.ffauto","/data/data/com.ffaim",
  "/data/data/com.ffwall","/data/data/com.ffspeed","/data/data/com.ffteleport","/data/data/com.ffantiban",
  "/data/data/com.ffbypass","/data/data/com.ffroot","/data/data/com.ffemulator","/data/data/com.ffmacro"
];

const THREAT_DB: Threat[] = [
  { name: 'Proxy Wi-Fi Manual', pkg: 'ProxySettings', type: 'PROXY', severity: 'critical', keller: 'xa' },
  { name: 'Proxy Wi-Fi Manual (HTTP)', pkg: 'HTTPProxy', type: 'PROXY', severity: 'critical', keller: 'xa' },
  { name: 'Proxy Wi-Fi Manual (HTTPS)', pkg: 'HTTPSProxy', type: 'PROXY', severity: 'critical', keller: 'xa' },
  { name: 'Proxy Wi-Fi Manual (SOCKS)', pkg: 'SOCKSProxy', type: 'PROXY', severity: 'critical', keller: 'xa' },
  { name: 'Proxy Auto-Config', pkg: 'ProxyAutoConfigURL', type: 'PROXY', severity: 'critical', keller: 'xa' },
  { name: 'Certificado Cheat CA', pkg: 'TrustStore.sqlite3', type: 'CERT', severity: 'critical', keller: 'xb' },
  { name: 'Certificado VPN/Proxy', pkg: 'com.apple.security.keychain', type: 'CERT', severity: 'critical', keller: 'xb' },
  { name: 'Certificado Root/Cheat', pkg: 'isroot: true', type: 'CERT', severity: 'critical', keller: 'xb' },
  { name: 'Servidor Nginx Proxy', pkg: 'nginx', type: 'PROXY', severity: 'critical', keller: 'xf' },
  { name: 'Proxy PC — Exclusivo Callers', pkg: 'PROXY_PC_EXCLUSIVE_CALLERS', type: 'PROXY', severity: 'critical', keller: 'xe' },
  { name: 'Proxy PC — High Risk', pkg: 'PROXY_PC_HIGH_RISK_POLICY', type: 'PROXY', severity: 'critical', keller: 'xe' },
  { name: 'Proxy PC — Pinning Bursts', pkg: 'PROXY_PC_PINNING_BURSTS', type: 'PROXY', severity: 'critical', keller: 'xe' },
  { name: 'Proxy PC — NSURL Volume', pkg: 'PROXY_PC_NSURLSESSIOND_VOLUME', type: 'PROXY', severity: 'critical', keller: 'xe' },
  { name: 'Proxy PC — MMCS', pkg: 'PROXY_PC_MMCS_VOLUME', type: 'PROXY', severity: 'critical', keller: 'xe' },
  { name: 'Proxy PC — OtaPKI', pkg: 'PROXY_PC_OTAPKI_BLOCKED', type: 'PROXY', severity: 'critical', keller: 'xe' },
  { name: 'Proxy PC — Identity Fail', pkg: 'PROXY_PC_ICLOUD_IDENTITY_FAIL', type: 'PROXY', severity: 'critical', keller: 'xe' },
  { name: 'Perfil MDM Proxy', pkg: 'MCProfileEvents.plist', type: 'MDM', severity: 'warning', keller: 'xh/xm' },
  { name: 'Perfil MDM Preferencias', pkg: 'ManagedPreferencesDomain.plist', type: 'MDM', severity: 'warning', keller: 'xh/xm' },
  { name: 'Proxy Free', pkg: 'com.proxy.free', type: 'PROXY', severity: 'critical' },
  { name: 'DripClient Proxy', pkg: 'com.dripclient.proxy', type: 'PROXY', severity: 'critical' },
  { name: 'Brevvent/Brevent', pkg: 'me.piebridge.brevent', type: 'PROXY', severity: 'critical' },
  { name: 'Turbo VPN', pkg: 'turbo.vpn', type: 'VPN', severity: 'warning' },
];

export async function processLogFile(
  content: string,
  onProgress: (pct: number) => void,
  onComplete: (found: Threat[]) => void
) {
  const lines = content.split('\n');
  const total = lines.length;
  const found: Threat[] = [];
  let i = 0;
  const CHUNK_SIZE = 1000;

  const lowerDb = THREAT_DB.map(t => ({
    ...t,
    pkgLower: t.pkg.toLowerCase(),
    nameLower: t.name.toLowerCase()
  }));

  const fullContentLower = content.toLowerCase();

  // Pre-check for DETECT_PATHS to add them as threats if found
  for (const path of DETECT_PATHS) {
    if (fullContentLower.includes(path.toLowerCase())) {
      found.push({
        name: 'Arquivo Detetado (Scanner)',
        severity: 'critical',
        pkg: path.split('/').pop() || path,
        type: 'FILE_MATCH',
        match: path
      });
    }
  }

  function processChunk() {
    const end = Math.min(i + CHUNK_SIZE, total);
    for (; i < end; i++) {
      const line = lines[i].toLowerCase();
      const rawLine = lines[i].trim();

      for (const t of lowerDb) {
        if (line.includes(t.pkgLower) || line.includes(t.nameLower)) {
          if (!found.find(f => f.name === t.name && f.line === i + 1)) {
            found.push({ ...t, line: i + 1, match: rawLine });
          }
        }
      }
    }

    const pct = total === 0 ? 100 : (i / total) * 100;
    onProgress(pct);

    if (i < total) {
      setTimeout(processChunk, 0);
    } else {
      onComplete(found);
    }
  }

  processChunk();
}
