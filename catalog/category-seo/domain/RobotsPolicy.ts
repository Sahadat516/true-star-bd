import { RobotsDirective } from './ValueObjects';

export class RobotsPolicy {
  constructor(
    public directive: RobotsDirective = new RobotsDirective('index, follow')
  ) {}
}\n