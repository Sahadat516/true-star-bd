import { ContentReference, SellerReplyReference } from './ValueObjects';
import { InvalidReviewContent } from './ReviewErrors';

export class ReviewContent {
  public title: string;
  public body: string;
  public sellerReply?: SellerReplyReference;
  public futureMediaAttachments: string[] = [];
  
  constructor(title: string, body: string, sellerReply?: SellerReplyReference) {
    this.title = title;
    this.body = body;
    this.sellerReply = sellerReply;
  }

  update(title: string, body: string) {
    this.title = title;
    this.body = body;
  }

  addSellerReply(reply: SellerReplyReference) {
    this.sellerReply = reply;
  }
}\n