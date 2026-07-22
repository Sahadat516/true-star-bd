import { MediaCollection } from './MediaCollection';
import { MediaPolicy } from './MediaPolicy';
import { MediaValidationFailed } from './MediaErrors';

export class MediaValidationService {
  static validate(productId: string, collections: MediaCollection[]) {
    if (!productId) throw new MediaValidationFailed("Product ID is required.");
    for (const collection of collections) {
      MediaPolicy.validateCollection(collection);
    }
  }
}\n