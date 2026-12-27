# Konfigurasi Cloudflare Proxy & Load Balancer — `hmsiunpam.com`

Dokumen ini berisi konfigurasi siap pakai untuk menempatkan **Cloudflare Proxy & Load Balancer** di depan server origin cPanel (`<ORIGIN_SERVER_IP>`) pada `hmsi-portal`.

> [!CAUTION]
> Jangan pernah menyimpan IP origin asli server maupun Cloudflare Account ID asli di dalam repositori publik agar proteksi WAF/DDoS Cloudflare tidak dapat di-bypass langsung ke server origin.

---

## 1. Status Infrastruktur Saat Ini

* **Origin Produksi (Domainesia cPanel):** `<ORIGIN_SERVER_IP>` (NS saat ini: `ns1.domainesia.net`, `ns2.domainesia.net`).
* **Akun Cloudflare:** `<CLOUDFLARE_ACCOUNT_ID>` — saat ini belum memiliki zone `hmsiunpam.com`.
* **Endpoint Health Check Backend:** `GET /api/health` pada [index.js](../server/src/index.js) mengembalikan HTTP `200` `{"ok":true,"db":"ok"}` bila Express & SQLite WAL aktif, atau HTTP `503` bila basis data bermasalah.

---

## 2. Pengaturan Backend (`server/.env`)

Tambahkan variabel berikut pada `server/.env` di produksi setelah domain melewati Cloudflare Proxy:

```env
TRUST_CLOUDFLARE=1
```

Dengan `TRUST_CLOUDFLARE=1`, `getClientIp(req)` di [keamanan.js](../server/src/keamanan.js) membaca header `CF-Connecting-IP` untuk:

* Pemblokiran IP oleh Super Admin (`blockBlockedIp`)
* Pembatasan laju anti-DDoS (`ddosLimiter`: 200 permintaan/menit/IP)

> [!IMPORTANT]
> Jangan aktifkan `TRUST_CLOUDFLARE=1` bila origin masih dapat diakses langsung dari internet tanpa firewall/Authenticated Origin Pulls, agar header `CF-Connecting-IP` tidak dapat dipalsukan (*spoofing*).

---

## 3. Catatan Arsitektur SQLite (Penting untuk Multi-Origin)

Karena basis data produksi menggunakan **SQLite lokal (`server/data/hmsi.db`)** dan berkas unggahan lokal (`server/data/berkas/`):

* **Mode yang disarankan:** **Active–Passive Failover** (1 Origin Utama `<ORIGIN_SERVER_IP>` + 1 Origin Cadangan hanya jika ada replikasi DB/berkas terjadwal atau mode maintenance).
* Hindari *active-active round-robin* pada dua server berbeda selama SQLite masih bersifat lokal, untuk mencegah ketidaksinkronan data (*split-brain*).

---

## 4. Konfigurasi Cloudflare (DNS, SSL, Monitor & Load Balancer)

### 4.1 DNS Records (Saat Migrasi NS ke Cloudflare)

| Tipe | Nama | Target | Proxy Status |
| :--- | :--- | :--- | :--- |
| `A` | `hmsiunpam.com` | `<ORIGIN_SERVER_IP>` | Proxied (Oranye) |
| `CNAME` | `www` | `hmsiunpam.com` | Proxied (Oranye) |
| `A` | `dev` | `<ORIGIN_SERVER_IP>` | DNS Only / Proxied |
| `MX` | `hmsiunpam.com` | `mail.hmsiunpam.com` (prio `0`) | DNS Only |
| `CNAME` | `mail` | `hmsiunpam.com` | DNS Only |

### 4.2 SSL/TLS & Cache

* **SSL/TLS Encryption Mode:** `Full (strict)` (memastikan AutoSSL cPanel di origin tetap tervalidasi).
* **Cache Rules:**
  * `/api/*` → **Bypass Cache** (agar autentikasi cookie `hmsi_session` dan data dinamis selalu segar).
  * `/assets/*` → Cache standar (sudah membawa header `public, max-age=31536000, immutable` dari Express).

### 4.3 Health Monitor (`/api/health`)

```json
{
  "type": "https",
  "description": "HMSI Portal API & SQLite Health",
  "method": "GET",
  "path": "/api/health",
  "port": 443,
  "interval": 60,
  "timeout": 5,
  "retries": 2,
  "expected_codes": "200",
  "expected_body": "\"ok\":true",
  "follow_redirects": false,
  "allow_insecure": false
}
```

### 4.4 Origin Pool & Load Balancer

```json
{
  "pool": {
    "name": "hmsi-primary-cpanel",
    "enabled": true,
    "minimum_origins": 1,
    "origins": [
      {
        "name": "domainesia-cpanel-id",
        "address": "<ORIGIN_SERVER_IP>",
        "enabled": true,
        "weight": 1,
        "header": {
          "Host": ["hmsiunpam.com"]
        }
      }
    ]
  },
  "load_balancer": {
    "name": "hmsiunpam.com",
    "proxied": true,
    "steering_policy": "off",
    "session_affinity": "cookie",
    "session_affinity_ttl": 1800,
    "fallback_pool": "hmsi-primary-cpanel",
    "default_pools": ["hmsi-primary-cpanel"]
  }
}
```

---

## 5. Langkah Aktivasi Produksi

1. Tambahkan zone `hmsiunpam.com` di Cloudflare dan impor seluruh DNS record (termasuk `MX`, `SPF`, `DKIM`, dan `CNAME mail`).
2. Ubah nameserver domain `hmsiunpam.com` ke nameserver yang diberikan Cloudflare, lalu tunggu propagasi DNS.
3. Aktifkan `TRUST_CLOUDFLARE=1` pada `server/.env` di cPanel dan restart Passenger.
4. Uji `https://hmsiunpam.com/api/health` dan pastikan respons HTTP `200` `{"ok":true,"db":"ok"}`.
