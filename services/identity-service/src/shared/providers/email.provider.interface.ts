export interface SendEmailOptions {
  to: string;
  subject: string;
  template: string;
  context: Record<string, any>;
}

export interface IEmailProvider {
  sendVerificationEmail(options: SendEmailOptions): Promise<void>;
  checkDeliveryStatus(messageId: string): Promise<string>;
}
