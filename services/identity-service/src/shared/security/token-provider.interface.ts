export interface ITokenProvider {
  sign(payload: any, options?: any): Promise<string>;
  verify(token: string): Promise<any>;
}
