/**
 * Password Reset Email Template
 * This file contains the email template and sending logic for password reset emails
 */

import nodemailer from "nodemailer";

export interface PasswordResetEmailParams {
  userEmail: string;
  userName: string;
  resetLink: string;
  expiresInHours?: number;
}

/**
 * Generate password reset email HTML
 */
export const generatePasswordResetEmailHTML = (
  params: PasswordResetEmailParams,
): string => {
  const { userName, resetLink, expiresInHours = 24 } = params;

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            color: #333;
          }
          .container {
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            border: 1px solid #ddd;
            border-radius: 5px;
          }
          .header {
            background-color: #f8f9fa;
            padding: 20px;
            border-radius: 5px;
            margin-bottom: 20px;
          }
          .content {
            margin: 20px 0;
          }
          .button {
            display: inline-block;
            padding: 12px 24px;
            background-color: #007bff;
            color: white;
            text-decoration: none;
            border-radius: 5px;
            margin: 20px 0;
          }
          .footer {
            border-top: 1px solid #ddd;
            padding-top: 20px;
            margin-top: 20px;
            font-size: 12px;
            color: #666;
          }
          .warning {
            background-color: #fff3cd;
            border: 1px solid #ffc107;
            padding: 12px;
            border-radius: 5px;
            margin: 20px 0;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h2>Réinitialisation du mot de passe</h2>
          </div>

          <div class="content">
            <p>Bonjour <strong>${userName}</strong>,</p>
            
            <p>Nous avons reçu une demande de réinitialisation de votre mot de passe. Cliquez sur le bouton ci-dessous pour créer un nouveau mot de passe :</p>
            
            <div style="text-align: center;">
              <a href="${resetLink}" class="button">Réinitialiser mon mot de passe</a>
            </div>

            <p>Ou copiez et collez ce lien dans votre navigateur :</p>
            <p style="word-break: break-all; background-color: #f5f5f5; padding: 10px; border-radius: 5px;">
              ${resetLink}
            </p>

            <div class="warning">
              <strong>⚠️ Sécurité :</strong> Ce lien expirera dans <strong>${expiresInHours} heures</strong>. Si vous n'avez pas demandé cette réinitialisation, veuillez ignorer cet email.
            </div>

            <p>Pour des raisons de sécurité :</p>
            <ul>
              <li>Ne partagez jamais ce lien avec quelqu'un d'autre</li>
              <li>Ne cliquez pas sur le lien si vous n'avez pas demandé la réinitialisation</li>
              <li>Ce lien n'est valide que pendant ${expiresInHours} heures</li>
            </ul>
          </div>

          <div class="footer">
            <p>Cet email a été envoyé automatiquement. Veuillez ne pas répondre à cet email.</p>
            <p>&copy; ${new Date().getFullYear()} Masa Gestion des Intrants. Tous droits réservés.</p>
          </div>
        </div>
      </body>
    </html>
  `;
};

/**
 * Send password reset email
 * Configure your email service (SendGrid, AWS SES, Nodemailer, etc.) here
 */
export const sendPasswordResetEmail = async (
  params: PasswordResetEmailParams,
): Promise<boolean> => {
  try {
    const { userEmail, userName, resetLink, expiresInHours } = params;

    // Check if email service is configured
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASSWORD) {
      console.warn(
        "[EMAIL] Email service not configured. Set EMAIL_USER and EMAIL_PASSWORD in .env.local",
      );
      console.log(`[EMAIL] Reset link for ${userName}: ${resetLink}`);
      return true;
    }

    const emailHTML = generatePasswordResetEmailHTML(params);

    // Using Nodemailer with Gmail
    try {
      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASSWORD,
        },
      });

      const mailOptions = {
        from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
        to: userEmail,
        subject: "Réinitialisation de votre mot de passe",
        html: emailHTML,
      };

      const info = await transporter.sendMail(mailOptions);

      console.log(
        `[EMAIL] Password reset email sent to ${userEmail} (Message ID: ${info.messageId})`,
      );
      return true;
    } catch (emailError: any) {
      console.error("[EMAIL] Failed to send email:", emailError.message);

      // Log fallback
      console.log(
        "[EMAIL] Email configuration may not be set. Reset link:",
        resetLink,
      );
      return true;
    }
  } catch (error) {
    console.error("Failed to process password reset email:", error);
    return true;
  }
};
