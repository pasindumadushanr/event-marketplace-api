import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { execFile } from 'node:child_process';
import { resolve } from 'node:path';

@Injectable()
export class RdsBackupService implements OnApplicationBootstrap {
  private readonly log = new Logger(RdsBackupService.name);
  private running = false;
  private completedDay = '';

  onApplicationBootstrap() {
    setTimeout(() => this.check(), 15000).unref();
  }

  @Cron('0 30 * * * *', { timeZone: 'UTC' })
  check() {
    if (process.env.RDS_DAILY_BACKUP !== 'true' || this.running) return;
    const day = new Date(Date.now() + 210 * 60000).toISOString().slice(0, 10);
    if (day === this.completedDay) return;
    const env: NodeJS.ProcessEnv = {};
    for (const name of [
      'PATH', 'HOME', 'NODE_EXTRA_CA_CERTS', 'BACKUP_DB_PASSWORD',
      'BACKUP_R2_ACCOUNT_ID', 'BACKUP_R2_KEY_ID', 'BACKUP_R2_SECRET',
      'BACKUP_ALERT_TO', 'RESEND_API_KEY', 'SMTP_FROM_EMAIL',
    ]) {
      if (process.env[name]) env[name] = process.env[name];
    }
    this.running = true;
    execFile(
      process.execPath,
      [resolve(process.cwd(), 'scripts/rds-backup/run.cjs')],
      { env, timeout: 600000, windowsHide: true },
      (error) => {
        this.running = false;
        if (error) {
          this.log.error('Daily RDS backup not verified; will retry next hour');
          return;
        }
        this.completedDay = day;
        this.log.log('Verified daily RDS archive for ' + day);
      },
    );
  }
}
