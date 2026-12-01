import { Logger } from '@nestjs/common';
import type { EmailService } from '../email/email.service';
import type { PrismaService } from '../prisma/prisma.service';

export const reviewLifecycleActions = [
  'SUBMITTED', 'RESUBMITTED', 'APPROVED', 'REJECTED', 'INFORMATION_REQUESTED',
];

const logger = new Logger('VendorSubmissionEmail');

export async function deliverSubmissionNotification(
  prisma: PrismaService,
  email: EmailService,
  businessId: string,
  eventId: string,
) {
  const now = new Date();
  const claimable = {
    id: eventId,
    businessId,
    action: 'SUBMITTED',
    OR: [
      { notificationStatus: { in: ['PENDING', 'FAILED'] } },
      {
        notificationStatus: 'SENDING',
        notificationAttemptAt: { lt: new Date(now.getTime() - 5 * 60000) },
      },
    ],
  };
  let claimed = false;
  const finish = (notificationStatus: 'SENT' | 'FAILED') =>
    prisma.applicationReviewEvent.updateMany({
      where: { id: eventId, notificationStatus: 'SENDING', notificationAttemptAt: now },
      data: { notificationStatus },
    });
  try {
    const [latest, business] = await Promise.all([
      prisma.applicationReviewEvent.findFirst({
        where: { businessId, action: { in: reviewLifecycleActions } },
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      }),
      prisma.business.findUnique({
        where: { id: businessId },
        select: {
          name: true,
          vendorStatus: true,
          city: true,
          district: true,
          email: true,
          phone: true,
          category: { select: { name: true } },
        },
      }),
    ]);
    if (latest?.id !== eventId || business?.vendorStatus !== 'UNDER_REVIEW') {
      await prisma.applicationReviewEvent.updateMany({
        where: claimable,
        data: { notificationStatus: 'SUPERSEDED' },
      });
      return 'SUPERSEDED';
    }
    if (!['PENDING', 'FAILED', 'SENDING'].includes(latest.notificationStatus))
      return latest.notificationStatus;
    const claim = await prisma.applicationReviewEvent.updateMany({
      where: claimable,
      data: { notificationStatus: 'SENDING', notificationAttemptAt: now },
    });
    if (!claim.count) return 'SENDING';
    claimed = true;
    const sent = await email.sendNewVendorApplicationNotification(
      'admineventmarketplace@gmail.com',
      latest.actorName,
      business.name,
      {
        applicationId: businessId,
        category: business.category?.name || 'Not provided',
        location: [business.city, business.district].filter(Boolean).join(', ') || 'Not provided',
        email: business.email || 'Not provided',
        phone: business.phone || 'Not provided',
      },
    );
    const result = sent ? 'SENT' : 'FAILED';
    await finish(result);
    if (!sent) logger.warn('Profile saved for review, but admin email delivery failed');
    return result;
  } catch {
    // Saving a profile for review does not depend on the email provider.
    if (claimed) await finish('FAILED').catch(() => undefined);
    else await prisma.applicationReviewEvent.updateMany({
      where: { id: eventId, businessId, action: 'SUBMITTED', notificationStatus: 'PENDING' },
      data: { notificationStatus: 'FAILED' },
    }).catch(() => undefined);
    logger.warn('Profile saved for review, but admin notification failed');
    return 'FAILED';
  }
}
