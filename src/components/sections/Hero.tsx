import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { quickAccess } from "../../data/content";
import type { Pengumuman } from "../../lib/pengumuman";
import { useApi } from "../../lib/useApi";
import { BellIcon } from "../icons/BellIcon";
import { CalendarIcon } from "../icons/CalendarIcon";
import { ImageIcon } from "../icons/ImageIcon";
import { MailIcon } from "../icons/MailIcon";
import { SendIcon } from "../icons/SendIcon";
import { useBahasa } from "../../lib/bahasa";

export function Announcement() {
    const { t } = useBahasa();
    const { data } = useApi<Pengumuman[]>("/pengumuman");
    const p = data?.[0];
    if (!p) return null;
    const sisa = (data?.length ?? 1) - 1;
    return (
        <div className="bg-brand-red text-white">
            <div className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3 text-sm md:px-10">
                <span className="rounded-full border border-white px-2.5 py-0.5 text-xs font-bold tracking-wider">
                    {t("PENGUMUMAN")}
                </span>
                <span className="min-w-[260px] flex-1">
                    <strong>{p.judul}.</strong>{" "}
                    {p.isi.length > 110
                        ? `${p.isi.slice(0, 110).trimEnd()}...`
                        : p.isi}
                </span>
                <Link
                    to="/pengumuman"
                    className="flex min-h-11 items-center font-bold underline"
                >
                    {sisa > 0
                        ? `${t('Lihat')} ${sisa + 1} ${t('pengumuman')}`
                        : t('Baca selengkapnya')}
                </Link>
            </div>
        </div>
    );
}

// Foto latar beranda diambil dari sampul album galeri ini.
const ALBUM_LATAR = "PKKMB Semester Genap 2024/2025";

export function Hero() {
    const { t } = useBahasa();
    const { data: albums } =
        useApi<{ nama: string; sampulUrl?: string }[]>("/galeri");
    const foto = albums?.find((a) => a.nama === ALBUM_LATAR)?.sampulUrl;

    return (
        <section className="relative isolate flex min-h-[calc(100dvh-69px)] w-full items-center overflow-hidden bg-ink text-white">
            {foto && (
                <img
                    src={foto}
                    alt=""
                    className="absolute inset-0 -z-10 h-full w-full object-cover object-[50%_80%]"
                    fetchPriority="high"
                />
            )}
            <div
                className="absolute inset-0 -z-10 bg-ink/70"
                aria-hidden="true"
            />
            <div className="mx-auto flex w-full max-w-[1280px] flex-col items-center gap-6 px-5 py-20 text-center md:px-10 md:py-24">
                <span className="text-[13px] font-bold tracking-[0.12em] text-white/85">
                    {t("WEBSITE RESMI HMSI UNPAM")}
                </span>
                <h1 className="mx-auto max-w-[900px] font-display text-[40px] font-extrabold leading-[1.05] tracking-tight md:text-[64px]">
                    <span className="block">{t("Ikuti kegiatan HMSI")}</span>
                    <span className="mt-3 block">
                        {t("dan temukan informasi terbarunya.")}
                    </span>
                </h1>
                <div className="flex flex-wrap justify-center gap-3">
                    <a
                        href="#agenda"
                        className="inline-flex min-h-[52px] items-center rounded-xl bg-brand-blue px-7 font-bold text-white no-underline hover:bg-surface hover:text-fg"
                    >
                        {t("Lihat agenda")}
                    </a>
                    <a
                        href="#berita"
                        className="inline-flex min-h-[52px] items-center rounded-xl border-2 border-white px-7 font-bold text-white no-underline hover:bg-surface hover:text-fg"
                    >
                        {t("Baca berita")}
                    </a>
                </div>
            </div>
            <a
                href="#visi-hmsi"
                aria-label={t("Gulir ke bawah")}
                title={t("Gulir ke bawah")}
                className="absolute bottom-6 left-1/2 flex h-11 w-11 -translate-x-1/2 items-center justify-center rounded-full border border-white/45 bg-ink/35 text-white/90 backdrop-blur-sm transition hover:border-white hover:bg-white/20 hover:text-white"
            >
                <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="animate-bounce motion-reduce:animate-none"
                    aria-hidden="true"
                >
                    <path d="M6 9l6 6 6-6" />
                </svg>
            </a>
        </section>
    );
}

// Ikon animasi per tautan cepat. Ikon ikut bergerak saat kartunya disorot kursor.
// Kotak diberi warna tipis, ikon memakai warna penuh agar terlihat jelas.
const ikonCepat: Record<
    string,
    { warna: string; ikon: (play: boolean) => ReactNode }
> = {
    "/agenda": {
        warna: "bg-brand-blue/10 text-brand-blue",
        ikon: (play) => (
            <CalendarIcon size={30} strokeWidth={2.2} play={play} />
        ),
    },
    "/berita": {
        warna: "bg-brand-red/10 text-brand-red",
        ikon: (play) => <BellIcon size={30} strokeWidth={2.2} play={play} />,
    },
    "/galeri": {
        warna: "bg-ink/10 text-fg",
        ikon: (play) => <ImageIcon size={30} strokeWidth={2.2} play={play} />,
    },
    "/bilas": {
        warna: "bg-brand-red/10 text-brand-red",
        ikon: (play) => <SendIcon size={30} strokeWidth={2.2} play={play} />,
    },
    "/kontak": {
        warna: "bg-brand-blue/10 text-brand-blue",
        ikon: (play) => <MailIcon size={30} strokeWidth={2.2} play={play} />,
    },
};

function KartuCepat({ q }: { q: (typeof quickAccess)[number] }) {
    const { t } = useBahasa();
    const [sorot, setSorot] = useState(false);
    return (
        <a
            href={q.href}
            onPointerEnter={() => setSorot(true)}
            onPointerLeave={() => setSorot(false)}
            onFocus={() => setSorot(true)}
            onBlur={() => setSorot(false)}
            className="flex cursor-pointer items-center gap-3.5 rounded-2xl border border-edge bg-surface p-4 text-fg no-underline transition-colors hover:border-ink xl:p-5"
        >
            <span
                className={`flex h-12 w-12 flex-none items-center justify-center rounded-2xl ${ikonCepat[q.href]?.warna ?? q.color}`}
            >
                {ikonCepat[q.href]?.ikon(sorot)}
            </span>
            <span className="flex min-w-0 flex-col">
                <span className="whitespace-nowrap text-[15px] font-bold leading-snug">{t(q.title)}</span>
                <span className="text-[13px] leading-snug text-fg-muted">{t(q.sub)}</span>
            </span>
        </a>
    );
}

export function QuickAccess() {
    return (
        <section className="bg-subtle">
            <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-4 px-5 py-8 sm:grid-cols-2 md:px-10 lg:grid-cols-5">
                {quickAccess.map((q) => (
                    <KartuCepat key={q.title} q={q} />
                ))}
            </div>
        </section>
    );
}
