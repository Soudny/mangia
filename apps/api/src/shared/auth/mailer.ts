import { Injectable, Logger } from '@nestjs/common';

export abstract class Mailer {
  abstract sendPasswordReset(to: string, link: string): Promise<void>;
}

@Injectable()
export class LogMailer extends Mailer {
  private readonly logger = new Logger('Mailer');

  sendPasswordReset(to: string, link: string): Promise<void> {
    this.logger.log(`Password reset for ${to}: ${link}`);
    return Promise.resolve();
  }
}
