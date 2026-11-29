import { Injectable, Logger } from '@nestjs/common';

/**
 * Sends account emails. Swap the provider for a real mail service by binding
 * a different implementation of this class in AuthModule.
 */
export abstract class Mailer {
  abstract sendPasswordReset(to: string, link: string): Promise<void>;
}

/** Development mailer: logs the link instead of sending it. */
@Injectable()
export class LogMailer extends Mailer {
  private readonly logger = new Logger('Mailer');

  async sendPasswordReset(to: string, link: string): Promise<void> {
    this.logger.log(`Password reset for ${to}: ${link}`);
  }
}
