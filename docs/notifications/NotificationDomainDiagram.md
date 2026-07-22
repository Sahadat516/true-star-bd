# Notification Domain Diagram
```mermaid
classDiagram
  class NotificationAggregate {
    +NotificationProfile profile
    +InboxItem item
    +Lifecycle lifecycle
    +Version version
    +markAsRead()
    +archive()
  }
```\n