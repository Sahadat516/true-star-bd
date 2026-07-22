export class UserCreatedEvent {
  constructor(public readonly correlationId: string, public readonly userId: string, public readonly identityId: string) {}
}

export class UserArchivedEvent {
  constructor(public readonly correlationId: string, public readonly userId: string) {}
}

export class UserRestoredEvent {
  constructor(public readonly correlationId: string, public readonly userId: string) {}
}

export class IdentityRegisteredEvent {
  constructor(public readonly correlationId: string, public readonly identityId: string) {}
}

export class IdentityDeletedEvent {
  constructor(public readonly correlationId: string, public readonly identityId: string) {}
}


export class ProfileUpdatedEvent {
  constructor(public readonly correlationId: string, public readonly userId: string, public readonly fieldsChanged: string[]) {}
}
export class ProfileCompletionChangedEvent {
  constructor(public readonly correlationId: string, public readonly userId: string, public readonly oldScore: number, public readonly newScore: number) {}
}


export class AvatarUploadStartedEvent {
  constructor(public readonly correlationId: string, public readonly userId: string, public readonly mediaAssetId: string) {}
}
export class AvatarUploadedEvent {
  constructor(public readonly correlationId: string, public readonly userId: string, public readonly mediaAssetId: string) {}
}
export class AvatarDeletedEvent {
  constructor(public readonly correlationId: string, public readonly userId: string, public readonly mediaAssetId: string) {}
}
export class MediaProcessingStartedEvent {
  constructor(public readonly correlationId: string, public readonly mediaAssetId: string) {}
}
export class MediaAvailableEvent {
  constructor(public readonly correlationId: string, public readonly mediaAssetId: string) {}
}


export class PreferencesCreatedEvent {
  constructor(public readonly correlationId: string, public readonly userId: string, public readonly preferencesId: string) {}
}
export class PreferencesInitializedEvent {
  constructor(public readonly correlationId: string, public readonly userId: string, public readonly preferencesId: string) {}
}
export class PreferencesArchivedEvent {
  constructor(public readonly correlationId: string, public readonly userId: string, public readonly preferencesId: string) {}
}
export class PreferencesRestoredEvent {
  constructor(public readonly correlationId: string, public readonly userId: string, public readonly preferencesId: string) {}
}
