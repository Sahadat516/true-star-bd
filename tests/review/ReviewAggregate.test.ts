import { ReviewAggregate } from '../../review/domain/ReviewAggregate';
import { ReviewProfile } from '../../review/domain/ReviewProfile';
import { ReviewContent } from '../../review/domain/ReviewContent';
import { ReviewMetadata } from '../../review/domain/ReviewMetadata';
import { ReviewLifecycle } from '../../review/domain/ReviewLifecycle';
import { ReviewVersion } from '../../review/domain/ReviewVersion';
import { ReviewId, VerifiedPurchaseReference, RatingReference, SellerReplyReference } from '../../review/domain/ValueObjects';
import { InvalidReviewContent, InvalidSellerReply } from '../../review/domain/ReviewErrors';

describe('ReviewAggregate', () => {
  it('should create and validate review', () => {
    const profile = new ReviewProfile(new ReviewId('1'), new VerifiedPurchaseReference('ord1'), new RatingReference('rat1'), 'r1', 's1');
    const content = new ReviewContent('Great', 'This was a great experience.');
    const aggregate = new ReviewAggregate(profile, content, new ReviewMetadata(), new ReviewLifecycle(), new ReviewVersion());
    expect(aggregate.content.title).toBe('Great');
  });

  it('should throw on invalid content', () => {
    const profile = new ReviewProfile(new ReviewId('1'), new VerifiedPurchaseReference('ord1'), new RatingReference('rat1'), 'r1', 's1');
    const content = new ReviewContent('Hi', 'Too short');
    expect(() => {
      new ReviewAggregate(profile, content, new ReviewMetadata(), new ReviewLifecycle(), new ReviewVersion());
    }).toThrow(InvalidReviewContent);
  });
  
  it('should prevent multiple seller replies', () => {
    const profile = new ReviewProfile(new ReviewId('1'), new VerifiedPurchaseReference('ord1'), new RatingReference('rat1'), 'r1', 's1');
    const content = new ReviewContent('Great', 'This was a great experience.');
    const aggregate = new ReviewAggregate(profile, content, new ReviewMetadata(), new ReviewLifecycle(), new ReviewVersion());
    
    aggregate.addSellerReply(new SellerReplyReference('rep1'));
    expect(() => {
      aggregate.addSellerReply(new SellerReplyReference('rep2'));
    }).toThrow(InvalidSellerReply);
  });
});\n