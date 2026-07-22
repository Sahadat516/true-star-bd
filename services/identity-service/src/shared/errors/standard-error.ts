export class DomainError extends Error {
  constructor(public message: string, public code: string) {
    super(message);
    this.name = 'DomainError';
  }
}

export class AuthenticationError extends Error {
  constructor(public message: string = 'Unauthorized') {
    super(message);
    this.name = 'AuthenticationError';
  }
}
