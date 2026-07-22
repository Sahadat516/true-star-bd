export class NotificationAlreadyExists extends Error { constructor(message: string) { super(message); this.name = "NotificationAlreadyExists"; } }
export class DuplicateNotification extends Error { constructor(message: string) { super(message); this.name = "DuplicateNotification"; } }
export class InvalidPriority extends Error { constructor(message: string) { super(message); this.name = "InvalidPriority"; } }
export class NotificationValidationFailed extends Error { constructor(message: string) { super(message); this.name = "NotificationValidationFailed"; } }\n