import nodemailer from 'nodemailer'
import { config } from './config.js'

const transport = config.smtp
  ? nodemailer.createTransport({
      host: config.smtp.host,
      port: config.smtp.port,
      secure: config.smtp.port === 465,
      auth: config.smtp.user ? { user: config.smtp.user, pass: config.smtp.pass } : undefined,
    })
  : null

export const mailEnabled = Boolean(transport)

export async function sendMail({ to, subject, text }) {
  if (!transport) {
    console.log(`\n[email contoh] Kepada: ${to}\nSubjek: ${subject}\n${text}\n`)
    return
  }
  await transport.sendMail({ from: config.smtp.from, to, subject, text })
}
