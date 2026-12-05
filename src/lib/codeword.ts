import { normalize } from "./text";

/**
 * True if the message contains her secret code word / phrase.
 * The caller must respond with a perfectly normal-looking reply –
 * the screen must NEVER reveal that an alert was sent.
 */
export function containsCodeWord(message: string, codeWord: string): boolean {
  const cw = normalize(codeWord);
  if (!cw) return false;
  return ` ${normalize(message)} `.includes(` ${cw} `);
}
