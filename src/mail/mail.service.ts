import nodemailer from 'nodemailer';
import { Injectable } from '@nestjs/common';

@Injectable()
export class MailService {

  private transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: 'shreyd4@gmail.com',
        pass: 'kpry ilka ajds giaq',
      },
    });
  }

  async sendResetEmail(email: string, token: string) {
    try {
      let mail = await this.transporter.sendMail({
        from: `"Support" <${process.env.MAIL_USER}>`,
        to: email,
        subject: 'Password Reset',
        html: `
          <p>You requested a password reset.</p>
          <p><b>Reset Link:</b></p>
          <a> href="http://localhost:3000/users/verifyResetToken/${token}">Reset Password</a>
        `,
      });

      console.log('Reset email sent:', mail);
    } catch (error) {
      console.error('Failed to send reset email', error);
      throw error;
    }
  }
}