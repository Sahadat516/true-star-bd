import { NotificationId } from './ValueObjects';
import { NotificationCategory } from './NotificationCategory';

export class InboxItem {
  public isRead: boolean = false;
  public futureWorkflowTasks: string[] = [];
  public futureAIRecommendations: string[] = [];
  public futureMentions: string[] = [];
  public futureBroadcasts: string[] = [];

  constructor(
    public readonly id: NotificationId,
    public title: string,
    public body: string,
    public category: NotificationCategory,
    public priority: number,
    public timestamp: Date = new Date()
  ) {}

  markAsRead() {
    this.isRead = true;
  }
}\n