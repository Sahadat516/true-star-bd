import { MetaTitle, MetaDescription, MetaKeywordSet } from './ValueObjects';

export class SeoMetadata {
  constructor(
    public title: MetaTitle,
    public description: MetaDescription,
    public keywords: MetaKeywordSet
  ) {}
}\n