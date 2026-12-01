import { Injectable, Inject, Logger, Optional } from '@nestjs/common';
import { PlatformSettingsService } from '../platform-settings/platform-settings.service';
import type { IEmailProvider } from './email.interface';
import { EmailTemplates, VendorApplicationDetails } from './email.templates';
import { frontendUrl } from '../frontend-url';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);

  constructor(
    @Inject('EMAIL_PROVIDER') private readonly emailProvider: IEmailProvider,
    @Optional() private readonly settings?: PlatformSettingsService,
  ) {}

  /**
   * Core sendMail function wrapping the Provider logic.
   * Other methods should always use this.
   */
  async sendMail(to: string, subject: string, html: string): Promise<boolean> {
    try {
      let fromName: string | undefined;
      try {
        const sender = await this.settings?.read('email');
        if (sender && 'fromName' in sender) fromName = sender.fromName;
      } catch {
        /* An unavailable settings database must not prevent OTP delivery. */
      }
      return await this.emailProvider.sendMail({
        to,
        subject,
        html,
        ...(fromName ? { fromName } : {}),
      });
    } catch (error) {
      this.logger.error(`Failed to send email to ${to}: ${error.message}`);
      // We return false rather than throwing so business logic is never blocked by email failures.
      return false;
    }
  }

  async sendContactConfirmation(email: string, name: string) {
    const html = EmailTemplates.getContactConfirmationTemplate(name);
    return this.sendMail(
      email,
      'We received your inquiry - Nakathata.lk',
      html,
    );
  }

  async sendAdminContactNotification(
    adminEmail: string,
    name: string,
    email: string,
    message: string,
  ) {
    const html = EmailTemplates.getAdminContactNotificationTemplate(
      name,
      email,
      message,
    );
    return this.sendMail(adminEmail, `New Contact Inquiry from ${name}`, html);
  }

  async sendVendorApprovalNotification(email: string, name: string) {
    const html = EmailTemplates.getVendorApprovalTemplate(name);
    return this.sendMail(
      email,
      'Your Vendor Account is Approved! - Nakathata.lk',
      html,
    );
  }

  async sendVendorReviewNotification(
    email: string,
    name: string,
    business: string,
    action: string,
    message: string,
    isPublished = false,
  ) {
    const siteUrl = frontendUrl();
    const titles = {
      APPROVED: isPublished ? 'Your vendor profile is approved and live' : 'Your vendor profile is approved',
      REJECTED: 'Update on your vendor application',
      INFORMATION_REQUESTED: 'More information needed for your application',
    };
    return this.sendMail(
      email,
      `${titles[action] || 'Vendor application update'} - Nakathata.lk`,
      EmailTemplates.getVendorReviewTemplate(
        name,
        business,
        action,
        message,
        `${siteUrl}/vendor`,
        isPublished,
      ),
    );
  }

  async sendOtpEmail(email: string, name: string, otp: string) {
    const html = EmailTemplates.getOtpVerificationTemplate(name, otp);
    return this.sendMail(email, 'Your Verification Code - Nakathata.lk', html);
  }

  async sendPasswordResetEmail(email: string, name: string, otp: string) {
    const html = EmailTemplates.getPasswordResetTemplate(name, otp);
    return this.sendMail(email, 'Reset Your Password - Nakathata.lk', html);
  }

  async sendNewVendorApplicationNotification(
    adminEmail: string,
    vendorName: string,
    businessName: string,
    details?: VendorApplicationDetails,
  ) {
    const siteUrl = frontendUrl();
    const html = EmailTemplates.getNewVendorApplicationNotificationTemplate(
      vendorName,
      businessName,
      details,
      `${siteUrl}/admin/vendors/approvals`,
    );
    return this.sendMail(
      adminEmail,
      'New Vendor Application Submitted - Nakathata.lk',
      html,
    );
  }

  async sendNewMessageNotification(
    email: string,
    recipientName: string,
    senderName: string,
    messagePreview: string,
  ) {
    const html = EmailTemplates.getNewMessageNotificationTemplate(
      recipientName,
      senderName,
      messagePreview,
    );
    return this.sendMail(email, `New Message from ${senderName}`, html);
  }
}
