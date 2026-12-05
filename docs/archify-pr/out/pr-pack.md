<!-- archify-pr-pack:start -->
<!-- archify-pr-meta: {"v":1,"baseSha":"7f0e76d02e871013431d37b7d0aac12314ba3ae7","headSha":"110677dd15a08ab676f446f3f54f6a0321e41bcd","assets":{}} -->
## HMSI Portal — RBAC Akses Fitur, Modul Pemilihan Ketum & Terjemahan EN/ID

Menambahkan manajemen akses fitur dinamis per role/bidang (role_akses_fitur, roleAksesCatalog, AksesFitur.tsx), melengkapi modul Pemilihan Ketua Umum (ketum_pemilihan, hasil_calon_pemilihan, PemilihanPublik.tsx), memperluas jenis arsip dokumen, serta melengkapi terjemahan bilingual halaman publik dan dashboard.

<code>filesChanged: 423</code> · <code>additions: 12159</code> · <code>deletions: 1845</code>

Diff: <code>origin/main...HEAD</code> · <code>7f0e76d</code> → <code>110677d</code> (three-dot, merge-base)

### Skema Database SQLite (ERD)

Penambahan tabel role_akses_fitur, ketum_pemilihan, dan hasil_calon_pemilihan serta migrasi dokumen dan laporan_kendala.

<a href="{{archify:asset:schema-light}}"><picture><source media="(prefers-color-scheme: dark)" srcset="{{archify:asset:schema-dark}}"><img alt="Skema Database SQLite (ERD) (erd diagram)" src="{{archify:asset:schema-light}}"></picture></a>

### Topologi Sistem (Architecture)

Alur antara frontend React (Halaman Publik, DashboardLayout, AksesFitur) dan backend Express (roleAkses API, roleAksesCatalog, Auth API, Pemilihan).

<a href="{{archify:asset:topology-light}}"><picture><source media="(prefers-color-scheme: dark)" srcset="{{archify:asset:topology-dark}}"><img alt="Topologi Sistem (Architecture) (architecture diagram)" src="{{archify:asset:topology-light}}"></picture></a>

<details><summary><b>Alur Pengaturan &amp; Pemakaian Akses Fitur (Sequence)</b></summary>

Super Admin menyimpan override checkbox ke role_akses_fitur; DashboardLayout menyaring menu sidebar dari aksesFitur[] pada /api/auth/me.

<a href="{{archify:asset:flow-light}}"><picture><source media="(prefers-color-scheme: dark)" srcset="{{archify:asset:flow-dark}}"><img alt="Alur Pengaturan &amp; Pemakaian Akses Fitur (Sequence) (sequence diagram)" src="{{archify:asset:flow-light}}"></picture></a>

</details>

### Changes (7)

<table>
<thead><tr><th>Subject</th><th>Kind</th><th>Change</th><th>Detail</th><th>View</th></tr></thead>
<tbody><tr><td style="white-space: nowrap"><code>role_akses_fitur</code><br><a href="{{archify:pr-url}}/files#diff-776942b43bee91f04898fa4762dd5cd9bd37754626f323ac1ad7519787a91dceR1"><code>server/src/tabel-tambahan.js:1</code> ↗</a></td><td style="white-space: nowrap">table</td><td style="white-space: nowrap">+ added</td><td>Override centang akses fitur per target_key dan fitur_key</td><td style="white-space: nowrap"><code>schema</code></td></tr><tr><td style="white-space: nowrap"><code>ketum_pemilihan &amp; hasil_calon_pemilihan</code><br><a href="{{archify:pr-url}}/files#diff-794e9c704d683c048925523f55cf84b4555074583325d723227ac19fbcd88694R1"><code>server/src/db.js:1</code> ↗</a></td><td style="white-space: nowrap">table</td><td style="white-space: nowrap">+ added</td><td>Data profil Ketum saat ini dan rekap suara online/offline</td><td style="white-space: nowrap"><code>schema</code></td></tr><tr><td style="white-space: nowrap"><code>roleAksesCatalog.js</code><br><a href="{{archify:pr-url}}/files#diff-eb1e9d9b923c64ef7db8a765ec259f783be3e72835f2c7c8e1901d092a08d849R1"><code>server/src/roleAksesCatalog.js:1</code> ↗</a></td><td style="white-space: nowrap">service</td><td style="white-space: nowrap">+ added</td><td>Katalog 13 target role/bidang dan 41 fitur</td><td style="white-space: nowrap"><code>topology</code></td></tr><tr><td style="white-space: nowrap"><code>/api/admin/akses-fitur</code><br><a href="{{archify:pr-url}}/files#diff-049f9b3391b1b54d80148e6c439f829b582af7cee5d95aeaf995c42d5e9e120dR1"><code>server/src/routes/roleAkses.js:1</code> ↗</a></td><td style="white-space: nowrap">endpoint</td><td style="white-space: nowrap">+ added</td><td>GET matriks, PUT override, POST reset bawaan diagram</td><td style="white-space: nowrap"><code>flow</code></td></tr><tr><td style="white-space: nowrap"><code>GET /api/auth/me &amp; POST /api/auth/login</code><br><a href="{{archify:pr-url}}/files#diff-49e0e3d4284c7b34f895f147becdc02c8540604d916446bde961f4780effa323R1"><code>server/src/routes/auth.js:1</code> ↗</a></td><td style="white-space: nowrap">endpoint</td><td style="white-space: nowrap">~ modified</td><td>Respons menyertakan array aksesFitur efektif</td><td style="white-space: nowrap"><code>flow</code></td></tr><tr><td style="white-space: nowrap"><code>DashboardLayout.tsx</code><br><a href="{{archify:pr-url}}/files#diff-ec5e35878f496c1f70f2c97db32f9bfac9de447bf4b23839893b49ef98ba46d2R1"><code>src/components/dashboard/DashboardLayout.tsx:1</code> ↗</a></td><td style="white-space: nowrap">component</td><td style="white-space: nowrap">~ modified</td><td>Menu sidebar Super Admin dibersihkan dan sidebar role lain disaring dengan aksesFitur</td><td style="white-space: nowrap"><code>topology</code></td></tr><tr><td style="white-space: nowrap"><code>PemilihanPublik.tsx</code><br><a href="{{archify:pr-url}}/files#diff-6e23f58389873d13602ca4503adaceeb6b2180cb0b506e93eb9b67ec2dc16a95R1"><code>src/components/sections/PemilihanPublik.tsx:1</code> ↗</a></td><td style="white-space: nowrap">component</td><td style="white-space: nowrap">+ added</td><td>Panel informasi pemilihan, hitung mundur WIB, profil Ketum, voting online, dan hasil</td><td style="white-space: nowrap"><code>topology</code></td></tr></tbody>
</table>

<sub>Diagrams generated by Archify from change-marked JSON; removed items stay in place as ghosts. Counts are objective evidence, not a review verdict.</sub>
<!-- archify-pr-pack:end -->
