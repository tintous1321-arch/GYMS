import 'server-only'
import nodemailer from 'nodemailer'

// Usa el mismo Gmail con contraseña de aplicación que ya configuraste en Supabase.
// Variables en .env.local: SMTP_USER, SMTP_PASS, SMTP_FROM_NAME (opcional)
export async function sendEmail(to: string, subject: string, html: string) {
  const user = process.env.SMTP_USER
  const pass = process.env.SMTP_PASS
  if (!user || !pass) {
    console.error('sendEmail: faltan SMTP_USER o SMTP_PASS en .env.local')
    return false
  }
  try {
    const transport = nodemailer.createTransport({ host: 'smtp.gmail.com', port: 465, secure: true, auth: { user, pass } })
    await transport.sendMail({
      from: `"${process.env.SMTP_FROM_NAME ?? 'GymFlow'}" <${user}>`,
      to, subject, html,
    })
    return true
  } catch (e) {
    console.error('sendEmail:', e instanceof Error ? e.message : e)
    return false
  }
}