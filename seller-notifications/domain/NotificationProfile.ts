import { SellerReference, InboxId } from './ValueObjects';
export class NotificationProfile {
  constructor(
    public readonly sellerReference: SellerReference,
    public readonly inboxId: InboxId
  ) {}
}\n