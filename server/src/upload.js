import { randomUUID } from 'node:crypto'
import { existsSync, mkdirSync, unlinkSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import sharp from 'sharp'
import { config } from './config.js'

export const imageDir = join(config.uploadDir, 'gambar')

// Lebar maksimum hasil. Gambar lebih lebar dikecilkan; yang lebih kecil dibiarkan.
const LEBAR_MAKS = 1600
const KUALITAS_WEBP = 80

// Jenis gambar dikenali dari isi berkas (magic bytes), bukan dari nama atau header yang dikirim pengguna.
// Mendukung JPG/JPEG, PNG, GIF, AVIF, BMP, TIFF, WebP, dan SVG — semuanya otomatis dikonversi ke WebP.
export function detectImage(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 4) return null
  if (buf.length > 12 && buf[0] === 0x89 && buf.subarray(1, 4).toString('latin1') === 'PNG') return { ext: 'png', mime: 'image/png' }
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { ext: 'jpg', mime: 'image/jpeg' }
  if (buf.length > 12 && buf.subarray(0, 4).toString('latin1') === 'RIFF' && buf.subarray(8, 12).toString('latin1') === 'WEBP') return { ext: 'webp', mime: 'image/webp' }
  if (buf.length > 6 && (buf.subarray(0, 6).toString('latin1') === 'GIF87a' || buf.subarray(0, 6).toString('latin1') === 'GIF89a')) return { ext: 'gif', mime: 'image/gif' }
  if (buf.length > 12 && buf.subarray(4, 8).toString('latin1') === 'ftyp') {
    const brand = buf.subarray(8, 12).toString('latin1')
    if (brand === 'avif' || brand === 'avis') return { ext: 'avif', mime: 'image/avif' }
  }
  if (buf[0] === 0x42 && buf[1] === 0x4d) return { ext: 'bmp', mime: 'image/bmp' }
  if (
    (buf[0] === 0x49 && buf[1] === 0x49 && buf[2] === 0x2a && buf[3] === 0x00) ||
    (buf[0] === 0x4d && buf[1] === 0x4d && buf[2] === 0x00 && buf[3] === 0x2a)
  ) {
    return { ext: 'tiff', mime: 'image/tiff' }
  }
  if (esSvg(buf)) return { ext: 'svg', mime: 'image/svg+xml' }
  return null
}

// SVG dikenali dari awal isinya (setelah spasi atau BOM opsional). Hanya dipakai sebagai masukan, tidak disajikan apa adanya.
function esSvg(buf) {
  const awal = buf.subarray(0, 512).toString('utf8').replace(/^﻿/, '').trimStart()
  return (awal.startsWith('<svg') || awal.startsWith('<?xml')) && buf.subarray(0, 4096).toString('utf8').includes('<svg')
}

// Semua gambar diubah menjadi WebP agar ringan saat dimuat. SVG dirasterisasi, sehingga skrip di dalamnya ikut hilang.
// Mengembalikan nama berkas, atau null bila gambar tidak bisa diproses.
// Bila `nama` diisi (misalnya nama album), berkas diberi nama dari nama itu, mis. "impact-si-1.webp".
// Nomornya dicari dari berkas yang sudah ada, sehingga tidak ada nama yang bentrok.
export async function saveImage(buf, type, { nama, width = LEBAR_MAKS, height, fit } = {}) {
  let hasil
  try {
    const sumber =
      type.ext === 'svg'
        ? sharp(buf, { density: 192, limitInputPixels: 40_000_000 })
        : sharp(buf, { limitInputPixels: 40_000_000 })
    const resizeOpts = height
      ? { width, height, fit: fit ?? 'cover', withoutEnlargement: true }
      : { width, withoutEnlargement: true }
    hasil = await sumber
      .rotate()
      .resize(resizeOpts)
      .webp({ quality: KUALITAS_WEBP })
      .toBuffer()
  } catch {
    return null
  }
  mkdirSync(imageDir, { recursive: true })
  const file = nama ? namaBerkasDari(nama) : `${randomUUID()}.webp`
  writeFileSync(join(imageDir, file), hasil)
  return file
}

export function slugNama(teks) {
  const hasil = String(teks ?? '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
  return hasil || 'foto'
}

function namaBerkasDari(nama) {
  const dasar = slugNama(nama)
  for (let n = 1; ; n++) {
    const file = `${dasar}-${n}.webp`
    if (!existsSync(join(imageDir, file))) return file
  }
}

export function removeImage(file) {
  if (!file) return
  const path = join(imageDir, file)
  try {
    if (existsSync(path)) unlinkSync(path)
  } catch {
    /* sudah tidak ada */
  }
}

export const imageUrl = (file) => (file ? `/api/gambar/${file}` : undefined)
