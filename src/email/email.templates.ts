import { frontendUrl } from '../frontend-url';

const escapeHtml = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (character) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        character
      ]!,
  );
export type VendorApplicationDetails = {
  applicationId: string;
  category: string;
  location: string;
  email: string;
  phone: string;
};

export const EmailTemplates = {
  getVendorReviewTemplate: (
    name: string,
    business: string,
    action: string,
    message: string,
    dashboardUrl: string,
    isPublished = false,
  ) => `
    <div style="font-family:sans-serif;max-width:600px;margin:auto;padding:24px">
      <h2>${action === 'APPROVED' ? 'Your vendor profile is approved' : 'Nakathata.lk application update'}</h2><p>Hi ${escapeHtml(name)},</p><p>Your ${action === 'APPROVED' ? 'profile' : 'application'} for <strong>${escapeHtml(business)}</strong> ${action === 'APPROVED' ? 'has been approved.' : action === 'REJECTED' ? 'was not approved at this time.' : 'needs more information before we can finish the review.'}</p>
      ${message ? `<p style="white-space:pre-wrap;background:#f8fafc;padding:16px">${escapeHtml(message)}</p>` : ''}
      <p>${action === 'APPROVED' ? (isPublished ? 'Your page is now live on Nakathata.lk. Customers can find it, and you don’t need to publish it yourself.' : 'Open My Business Page to check your page’s visibility.') : 'Open your dashboard to update your profile, attach any requested documents, and submit it for review again.'}</p>
      <p><a href="${escapeHtml(dashboardUrl)}" style="display:inline-block;background:#183e38;color:#ffffff;border-radius:8px;padding:12px 18px;text-decoration:none;font-weight:bold">${action === 'APPROVED' ? 'Open My Business Page' : 'Open vendor dashboard'}</a></p><p>Nakathata.lk review team</p>
    </div>`,
  getContactConfirmationTemplate: (name: string) => `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h2 style="color: #0f172a;">Thank you for contacting us, ${name}!</h2>
      <p style="color: #475569; line-height: 1.6;">We have received your message and our team will get back to you as soon as possible.</p>
      <p style="color: #475569; line-height: 1.6;">In the meantime, feel free to explore our premium vendors.</p>
      <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
      <p style="color: #94a3b8; font-size: 12px;">This is an automated message from Nakathata.lk.</p>
    </div>
  `,

  getAdminContactNotificationTemplate: (
    name: string,
    email: string,
    message: string,
  ) => `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h2 style="color: #0f172a;">New Contact Inquiry</h2>
      <p><strong>From:</strong> ${name} (${email})</p>
      <div style="background-color: #f8fafc; padding: 15px; border-radius: 8px; margin-top: 15px;">
        <p style="color: #475569; margin: 0;">${message}</p>
      </div>
    </div>
  `,

  getVendorApprovalTemplate: (name: string) => `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h2 style="color: #0f172a;">Congratulations, ${name}!</h2>
      <p style="color: #475569; line-height: 1.6;">Your vendor application for Nakathata.lk has been approved by our administrative team.</p>
      <p style="color: #475569; line-height: 1.6;">You can now log in to your Vendor Dashboard to create packages, manage bookings, and grow your business.</p>
      <div style="margin-top: 30px;">
        <a href="${escapeHtml(frontendUrl())}/vendor" style="background-color: #D4AF37; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">Go to Dashboard</a>
      </div>
      <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 30px 0;" />
      <p style="color: #94a3b8; font-size: 12px;">Welcome to the Nakathata.lk Marketplace.</p>
    </div>
  `,

  getOtpVerificationTemplate: (name: string, otp: string) => `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h2 style="color: #0f172a;">Verify your email address</h2>
      <p style="color: #475569; line-height: 1.6;">Hi ${name},</p>
      <p style="color: #475569; line-height: 1.6;">Thank you for registering at Nakathata.lk. Please use the following 6-digit code to verify your email address. This code will expire in 15 minutes.</p>
      <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center;">
        <span style="font-size: 32px; font-weight: bold; letter-spacing: 4px; color: #0f172a;">${otp}</span>
      </div>
      <p style="color: #475569; line-height: 1.6;">If you did not request this, please ignore this email.</p>
      <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 30px 0;" />
      <p style="color: #94a3b8; font-size: 12px;">Nakathata.lk Security Team</p>
    </div>
  `,

  getNewVendorApplicationNotificationTemplate: (
    vendorName: string,
    businessName: string,
    details?: VendorApplicationDetails,
    reviewUrl = 'https://nakathata.lk/admin/vendors/approvals',
  ) => `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h2 style="color: #0f172a;">Vendor Profile Ready for Review</h2>
      <p style="color: #475569; line-height: 1.6;">A vendor has submitted their private business profile for review before publishing.</p>
      <div style="background-color: #f8fafc; padding: 15px; border-radius: 8px; margin-top: 15px;">
        <p style="color: #475569; margin: 5px 0;"><strong>Vendor Name:</strong> ${escapeHtml(vendorName)}</p>
        <p style="color: #475569; margin: 5px 0;"><strong>Business Name:</strong> ${escapeHtml(businessName)}</p>
        ${
          details
            ? Object.entries({
                'Application ID': details.applicationId,
                Category: details.category,
                Location: details.location,
                'Business email': details.email,
                Phone: details.phone,
              })
                .map(
                  ([label, value]) =>
                    `<p style="color: #475569; margin: 5px 0;"><strong>${label}:</strong> ${escapeHtml(value)}</p>`,
                )
                .join('')
            : ''
        }
      </div>
      <div style="margin-top: 30px;">
        <a href="${escapeHtml(reviewUrl)}" style="background-color: #0f172a; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">Review Applications</a>
      </div>
      <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 30px 0;" />
      <p style="color: #94a3b8; font-size: 12px;">Automated Admin Notification</p>
    </div>
  `,

  getNewMessageNotificationTemplate: (
    recipientName: string,
    senderName: string,
    messagePreview: string,
  ) => `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h2 style="color: #0f172a;">New Message from ${senderName}</h2>
      <p style="color: #475569; line-height: 1.6;">Hi ${recipientName}, you have received a new message on Nakathata.lk.</p>
      <div style="background-color: #f8fafc; padding: 15px; border-radius: 8px; margin-top: 15px; font-style: italic;">
        <p style="color: #475569; margin: 0;">"${messagePreview}"</p>
      </div>
      <div style="margin-top: 30px;">
        <a href="${escapeHtml(frontendUrl())}/vendor/messages" style="background-color: #D4AF37; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">Reply Now</a>
      </div>
      <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 30px 0;" />
      <p style="color: #94a3b8; font-size: 12px;">To stop receiving these emails, update your email notification settings in your Vendor Dashboard.</p>
    </div>
  `,

  getPasswordResetTemplate: (name: string, otp: string) => `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h2 style="color: #0f172a;">Reset your Nakathata.lk password</h2>
      <p style="color: #475569; line-height: 1.6;">Hi ${name},</p>
      <p style="color: #475569; line-height: 1.6;">We received a request to reset the password for your Nakathata.lk account. Please use the following 6-digit recovery code. This code will expire in 15 minutes.</p>
      <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center;">
        <span style="font-size: 32px; font-weight: bold; letter-spacing: 4px; color: #0f172a;">${otp}</span>
      </div>
      <p style="color: #475569; line-height: 1.6;">If you did not request a password reset, you can safely ignore this email. Your password will remain unchanged.</p>
      <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 30px 0;" />
      <p style="color: #94a3b8; font-size: 12px;">Nakathata.lk Security Team</p>
    </div>
  `,
};
