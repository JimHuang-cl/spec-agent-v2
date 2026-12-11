// Credential checks apply to text, not the encoded bytes of embedded images. Keep scanning everything around an
// image so a real credential elsewhere on the same (possibly minified) line is still reported.
const SECRET = /(gh[pousr]_[A-Za-z0-9]{30,}|\bsk-[A-Za-z0-9_-]{30,}|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY-----|figd_[A-Za-z0-9_-]{20,}|(?:password|passwd|api[_-]?key|access[_-]?token|secret)["']?\s*[:=]\s*["'][^"'\s]{8,})/i;

export function containsCredential(text: string): boolean {
  return SECRET.test(text.replace(/data:image\/[a-z0-9.+-]+;base64,[a-z0-9+/=]+/gi, 'data:image/[encoded bytes omitted]'));
}
