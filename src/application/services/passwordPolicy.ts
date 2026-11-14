export const MIN_PASSWORD_LENGTH = 8
export const MAX_PASSWORD_BYTES = 72

export function passwordByteLength(password: string): number {
  return Buffer.byteLength(password, "utf8")
}

export function isValidNewPassword(password: string): boolean {
  return (
    password.length >= MIN_PASSWORD_LENGTH &&
    passwordByteLength(password) <= MAX_PASSWORD_BYTES
  )
}
