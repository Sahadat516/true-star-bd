import { ModerationState } from './ModerationCase';
import { InvalidModerationStateTransition, ModerationAlreadyCompleted } from './ModerationErrors';

export class ModerationPolicy {
  static validateDecisionTransition(currentState: ModerationState) {
    if (currentState === ModerationState.APPROVED || currentState === ModerationState.REJECTED || currentState === ModerationState.ARCHIVED) {
      throw new ModerationAlreadyCompleted('Moderation case is already in a terminal state.');
    }
  }
}\n