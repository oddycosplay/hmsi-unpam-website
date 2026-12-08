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

// Banner resmi periode 2026/2027 sudah berisi judul dan logo, jadi ditampilkan utuh tanpa tulisan di atasnya.
const BANNER_BERANDA = "/pengumuman/hmsi-2026-2027-pamit.jpg";

export function Hero() {
    const { t } = useBahasa();

    return (
        <section className="w-full bg-ink text-white">
            <img
                src={BANNER_BERANDA}
                alt={t("Pengurus HMSI Universitas Pamulang periode 2026/2027")}
                width={1430}
                height={617}
                className="h-auto max-h-[calc(100dvh-300px)] min-h-[160px] w-full object-cover object-[50%_20%]"
                fetchPriority="high"
            />
            <div className="mx-auto flex w-full max-w-[1280px] flex-col items-center gap-4 px-5 py-6 text-center md:px-10">
                <span className="text-[13px] font-bold tracking-[0.12em] text-white/85">
                    {t("WEBSITE RESMI HMSI UNPAM")}
                </span>
                <h1 className="mx-auto max-w-[1100px] font-display text-[28px] font-extrabold leading-[1.15] tracking-tight md:text-[36px]">
                    {t("Ikuti kegiatan HMSI")} {t("dan temukan informasi terbarunya.")}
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
