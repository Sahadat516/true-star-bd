import { ReviewAggregate } from '../domain/ReviewAggregate';
import { ReviewRepository } from '../repository/ReviewRepository';
import { ReviewProfile } from '../domain/ReviewProfile';
import { ReviewContent } from '../domain/ReviewContent';
import { ReviewMetadata } from '../domain/ReviewMetadata';
import { ReviewLifecycle } from '../domain/ReviewLifecycle';
import { ReviewVersion } from '../domain/ReviewVersion';
import { ReviewPolicy } from '../domain/ReviewPolicy';
import { ReviewId, VerifiedPurchaseReference, RatingReference, SellerReplyReference } from '../domain/ValueObjects';
import { ReviewCreated, ReviewUpdated, SellerReplied, ReviewReported, ReviewArchived } from '../domain/ReviewEvents';

export class ReviewApplication {
  constructor(private readonly repository: ReviewRepository) {}

  async createReview(orderId: string, ratingId: string, raterId: string, sellerId: string, title: string, body: string): Promise<ReviewAggregate> {
    const existing = await this.repository.countByOrderId(orderId);
    ReviewPolicy.validateOneReviewPerOrder(existing);

    const profile = new ReviewProfile(new ReviewId('rev-' + Date.now()), new VerifiedPurchaseReference(orderId), new RatingReference(ratingId), raterId, sellerId);
    const content = new ReviewContent(title, body);
    const metadata = new ReviewMetadata();
    
    const aggregate = new ReviewAggregate(profile, content, metadata, new ReviewLifecycle(), new ReviewVersion());
    await this.repository.save(aggregate);
    // emit ReviewCreated
    return aggregate;
  }

  async updateReview(reviewId: string, title: string, body: string): Promise<void> {
    const aggregate = await this.repository.findById(reviewId);
    if (!aggregate) throw new Error("Review not found");

    aggregate.updateContent(title, body);
    await this.repository.save(aggregate);
    // emit ReviewUpdated
  }

  async replyToReview(reviewId: string, sellerId: string, replyContent: string): Promise<void> {
    const aggregate = await this.repository.findById(reviewId);
    if (!aggregate) throw new Error("Review not found");
    if (aggregate.profile.sellerId !== sellerId) throw new Error("Unauthorized");

    aggregate.addSellerReply(new SellerReplyReference('rep-' + Date.now()));
    await this.repository.save(aggregate);
    // emit SellerReplied
  }

  async reportReview(reviewId: string, reporterId: string): Promise<void> {
    const aggregate = await this.repository.findById(reviewId);
    if (!aggregate) throw new Error("Review not found");

    aggregate.report();
    await this.repository.save(aggregate);
    // emit ReviewReported
  }

  async archiveReview(reviewId: string): Promise<void> {
    const aggregate = await this.repository.findById(reviewId);
    if (!aggregate) throw new Error("Review not found");
    
    aggregate.archive();
    await this.repository.save(aggregate);
    // emit ReviewArchived
  }

  async restoreReview(reviewId: string): Promise<void> {
    const aggregate = await this.repository.findById(reviewId);
    if (!aggregate) throw new Error("Review not found");
    
    aggregate.restore();
    await this.repository.save(aggregate);
  }
}\n