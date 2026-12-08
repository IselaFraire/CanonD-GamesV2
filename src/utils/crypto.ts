/**
 * Utilidad criptográfica cliente usando Web Crypto API.
 * Garantiza cumplimiento con el principio de seguridad y LFPDPPP:
 * nunca se almacenan contraseñas en texto claro en localStorage.
 */
export async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return hashHex;
}
