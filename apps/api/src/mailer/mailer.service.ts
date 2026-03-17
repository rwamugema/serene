import { Injectable, Logger } from '@nestjs/common';
import nodemailer from 'nodemailer';

@Injectable()
export class MailerService {
  private readonly logger = new Logger(MailerService.name);
  private readonly webUrl = process.env.WEB_URL ?? 'http://localhost:3000';

  private async createTransport() {
    const host = process.env.SMTP_HOST;
    const port = process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : 587;
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;
    const from = process.env.SMTP_FROM ?? 'Amahoro <noreply@amahoro.rw>';
    if (!host || !user || !pass) {
      // Fall back to Ethereal test account for preview
      const testAccount = await nodemailer.createTestAccount();
      this.logger.log(testAccount);
      const transport = nodemailer.createTransport({
        host: testAccount.smtp.host,
        port: testAccount.smtp.port,
        secure: testAccount.smtp.secure,
        auth: { user: testAccount.user, pass: testAccount.pass },
      });
      return { transport, from, preview: true };
    }

    return {
      transport: nodemailer.createTransport({
        host,
        port,
        auth: { user, pass },
      }),
      from,
      preview: false,
    };
  }

  async sendTrackingLink(opts: {
    to: string;
    name: string;
    trackingToken: string;
    deceasedName: string;
  }) {
    const trackingUrl = `${this.webUrl}/track/${opts.trackingToken}`;
    const subject = `Your funeral case tracking link — ${opts.deceasedName}`;
    const html = `
      <div style="font-family:Georgia,serif;max-width:560px;margin:0 auto;color:#1a1a1a;">
        <h2 style="font-weight:normal;border-bottom:1px solid #e5e5e5;padding-bottom:16px;">
          Amahoro Funeral Services
        </h2>
        <p>Dear ${opts.name},</p>
        <p>
          Your funeral case for <strong>${opts.deceasedName}</strong> has been created.
          You can track the progress of all items at any time using the link below.
        </p>
        <p style="margin:32px 0;text-align:center;">
          <a href="${trackingUrl}"
             style="background:#1a1a1a;color:#fff;padding:14px 28px;text-decoration:none;border-radius:4px;font-family:sans-serif;font-size:14px;">
            Track Your Case
          </a>
        </p>
        <p style="font-size:12px;color:#666;">
          Or copy this link: <a href="${trackingUrl}">${trackingUrl}</a>
        </p>
        <p style="font-size:12px;color:#999;border-top:1px solid #e5e5e5;padding-top:16px;margin-top:32px;">
          Please keep this link private. It gives access to your case details without a password.
        </p>
      </div>
    `;

    const smtp = await this.createTransport();

    const info = await smtp.transport.sendMail({
      from: smtp.from,
      to: opts.to,
      subject,
      html,
    });

    if (smtp.preview) {
      const previewUrl = nodemailer.getTestMessageUrl(info);
      this.logger.log(`[MAILER] Preview email at: ${previewUrl}`);
    } else {
      this.logger.log(`Tracking link sent to ${opts.to}`);
    }
  }
}
