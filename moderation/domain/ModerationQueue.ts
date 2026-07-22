import { ModerationCase } from './ModerationCase';

export class ModerationQueue {
  private queue: ModerationCase[] = [];

  enqueue(modCase: ModerationCase) {
    this.queue.push(modCase);
    this.queue.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  }

  dequeue(): ModerationCase | undefined {
    return this.queue.shift();
  }

  getPendingCases(): ModerationCase[] {
    return this.queue.filter(c => c.state === 'PENDING');
  }
}\n