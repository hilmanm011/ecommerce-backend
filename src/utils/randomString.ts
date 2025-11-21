import crypto from "crypto";

export function generateRandomString(length: number): string {
  return crypto
    .randomBytes(Math.ceil(length / 2))
    .toString("hex") // ubah ke hex string
    .slice(0, length); // potong sesuai panjang
}
