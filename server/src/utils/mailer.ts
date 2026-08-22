import nodemailer from 'nodemailer';

export const sendOnboardingEmail = async (
  personalEmail: string,
  loginId: string,
  email: string,
  tempPassword: string,
  firstName: string,
  companyName: string
) => {
  const host = process.env.SMTP_HOST?.trim();
  const port = Number(process.env.SMTP_PORT) || 587;
  const user = process.env.SMTP_USER?.trim();
  // Strip spaces often present in Google App Passwords (e.g., "abcd efgh ijkl mnop")
  const pass = process.env.SMTP_PASS?.replace(/\s+/g, '').trim();
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;
  // If host is Gmail, default sender to the authenticated user email to prevent Gmail 535/550 reject
  const isGmail = host?.includes('gmail') || user?.includes('@gmail');
  const from = process.env.SMTP_FROM || (user ? `"Odoo HRMS" <${user}>` : `"Odoo HRMS Security" <noreply@odooindia.com>`);

  const mailOptions = {
    from: isGmail && user ? `"Odoo HRMS" <${user}>` : from,
    to: personalEmail,
    subject: `Welcome to ${companyName} - Your HRMS Login Credentials`,
    text: `Hello ${firstName},

Welcome to ${companyName}! Your HRMS employee account has been created.

Please use the following credentials to sign in to your HRMS Portal:
- Portal URL: http://localhost:5173/
- Login ID: ${loginId} (or Email: ${email})
- Temporary Password: ${tempPassword}

Note: For security compliance, you will be prompted to change your password during your first sign-in.

Best regards,
HR Operations Team
${companyName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
        <div style="text-align: center; margin-bottom: 20px;">
          <h2 style="color: #604058; margin: 0;">Welcome to ${companyName}</h2>
          <p style="color: #666; margin: 5px 0 0 0;">HR Portal Onboarding</p>
        </div>
        <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
        <p>Hello <strong>${firstName}</strong>,</p>
        <p>Welcome to the team! Your employee account has been successfully set up on the HRMS portal.</p>
        <p>Please use the credentials below to log in and access your payroll, attendance, and leave management systems:</p>
        <div style="background-color: #f8f9fa; border: 1px dashed #604058; padding: 15px; border-radius: 6px; margin: 20px 0;">
          <table style="width: 100%; font-size: 14px;">
            <tr>
              <td style="font-weight: bold; width: 140px; padding: 4px 0;">Portal Link:</td>
              <td style="padding: 4px 0;"><a href="http://localhost:5173/" style="color: #604058; font-weight: bold; text-decoration: none;">http://localhost:5173/</a></td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 4px 0;">Login ID:</td>
              <td style="font-family: monospace; font-weight: bold; font-size: 15px; padding: 4px 0; color: #604058;">${loginId}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 4px 0;">Work Email:</td>
              <td style="font-family: monospace; padding: 4px 0;">${email}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 4px 0;">Temp Password:</td>
              <td style="font-family: monospace; font-weight: bold; font-size: 15px; padding: 4px 0; color: #d9534f;">${tempPassword}</td>
            </tr>
          </table>
        </div>
        <p style="font-size: 12px; color: #777;"><em>* For security compliance, you will be prompted to reset this temporary password when you log in for the first time.</em></p>
        <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
        <p style="font-size: 12px; color: #999; text-align: center; margin: 0;">This email was sent automatically by ${companyName} HRMS.</p>
      </div>
    `
  };

  if (!host || !user || !pass) {
    console.log(`\n================================================================================`);
    console.log(`✉️  [MAIL SIMULATOR] SMTP not fully configured. Logging onboarding email:`);
    console.log(`To: ${personalEmail}`);
    console.log(`Subject: ${mailOptions.subject}`);
    console.log(`Body:\n${mailOptions.text}`);
    console.log(`================================================================================\n`);
    return { sent: true, simulated: true };
  }

  try {
    const transporter = isGmail
      ? nodemailer.createTransport({
          service: 'gmail',
          auth: { user, pass }
        })
      : nodemailer.createTransport({
          host,
          port,
          secure,
          auth: { user, pass }
        });

    const info = await transporter.sendMail(mailOptions);
    console.log(`✉️  [MAIL] Onboarding email successfully sent to ${personalEmail} (Message ID: ${info.messageId})`);
    return { sent: true, simulated: false };
  } catch (error) {
    console.error(`💥 [MAIL] Failed to dispatch onboarding email to ${personalEmail}:`, error);
    return { sent: false, error };
  }
};

export const sendSignupOTPEmail = async (
  email: string,
  otpCode: string,
  companyName: string
) => {
  const host = process.env.SMTP_HOST?.trim();
  const port = Number(process.env.SMTP_PORT) || 587;
  const user = process.env.SMTP_USER?.trim();
  // Strip spaces often present in Google App Passwords
  const pass = process.env.SMTP_PASS?.replace(/\s+/g, '').trim();
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;
  const isGmail = host?.includes('gmail') || user?.includes('@gmail');
  const from = process.env.SMTP_FROM || (user ? `"Odoo HRMS" <${user}>` : `"Odoo HRMS Security" <noreply@odooindia.com>`);

  const mailOptions = {
    from: isGmail && user ? `"Odoo HRMS" <${user}>` : from,
    to: email,
    subject: `Verify Your HRMS Registry Registration Code`,
    text: `Your Odoo HRMS registration code for ${companyName} is: ${otpCode}\nThis code will expire in 10 minutes.`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
        <div style="text-align: center; margin-bottom: 20px;">
          <h2 style="color: #604058; margin: 0;">Odoo HRMS</h2>
          <p style="color: #666; margin: 5px 0 0 0;">Company Registration Verification</p>
        </div>
        <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
        <p>Hello,</p>
        <p>Thank you for registering <strong>${companyName}</strong> on our HRMS platform. Please use the verification code below to complete your registration:</p>
        <div style="text-align: center; background-color: #f8f9fa; border: 1px dashed #604058; padding: 15px; border-radius: 6px; margin: 20px 0; font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #604058;">
          ${otpCode}
        </div>
        <p style="font-size: 12px; color: #777;">This code is valid for 10 minutes. If you did not request this registration, please ignore this email.</p>
        <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
        <p style="font-size: 11px; color: #999; text-align: center; margin: 0;">Odoo HRMS Security Team</p>
      </div>
    `
  };

  if (!host || !user || !pass) {
    console.log(`\n================================================================================`);
    console.log(`✉️  [MAIL SIMULATOR] SMTP not fully configured. Logging OTP email:`);
    console.log(`To: ${email}`);
    console.log(`Subject: ${mailOptions.subject}`);
    console.log(`Body:\n${mailOptions.text}`);
    console.log(`================================================================================\n`);
    return { sent: true, simulated: true };
  }

  try {
    const transporter = isGmail
      ? nodemailer.createTransport({
          service: 'gmail',
          auth: { user, pass }
        })
      : nodemailer.createTransport({
          host,
          port,
          secure,
          auth: { user, pass }
        });

    const info = await transporter.sendMail(mailOptions);
    console.log(`✉️  [MAIL] OTP registration email successfully sent to ${email} (Message ID: ${info.messageId})`);
    return { sent: true, simulated: false };
  } catch (error) {
    console.error(`💥 [MAIL] Failed to dispatch OTP email to ${email}:`, error);
    return { sent: false, error };
  }
};
