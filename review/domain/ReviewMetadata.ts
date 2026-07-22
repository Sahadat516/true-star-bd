export class ReviewMetadata {
  public helpfulCount: number = 0;
  public reportCount: number = 0;
  public futureAIFlags: string[] = [];
  public futureSpamSignals: string[] = [];

  incrementHelpful() { this.helpfulCount++; }
  incrementReport() { this.reportCount++; }
}\n