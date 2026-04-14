import { Injectable } from '@nestjs/common';
import nodemailer from 'nodemailer';
@Injectable()
export class MailerService {
    private async createTransporter() {
        // create reusable transporter object using the default SMTP transport
        const testAccount = await nodemailer.createTestAccount();
        const transport = nodemailer.createTransport({
            host: 'localhost',
            port: 1025,
            ignoreTLS: true,
            secure: false, // true for 465, false for other ports
            auth: {
                user: testAccount.user, // generated ethereal user
                pass: testAccount.pass, // generated ethereal password
            },
        });
        return transport;
    }

    // Méthode d'envoi d'email
    async sendSignupConfirmation(userEmail: string) {
        const transporter = await this.createTransporter();
        await transporter.sendMail({
            from: 'email@localhost.com',
            to: userEmail,
            subject: 'Inscription',
            html: '<h3>Confirmation of inscription</h3>',
        });
    }

    async sendResetPassword(userEmail: string, url: string, code?: string) {
        const transporter = await this.createTransporter();
        await transporter.sendMail({
            from: 'email@localhost.com',
            to: userEmail,
            subject: 'Reset Password',
            html: `
                <h3>Click on the link below to reset your password</h3>
                <a href="${url}">Reset Password</a>
                ${code ? `<p>Your reset code is: ${code}</p>` : ''}
                <p>Link expires in 15 minutes</p>
            `,
        });
    }
}
