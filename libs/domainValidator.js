/* Date: June 03, 2025
 * Author: Reajul Hasan Raju
 * Library: To validate and trim input/inserted domains
 * Source: https://github.com/ujaRHR/weblocker
 */

export function isValidDomain(domain) {
  if (typeof domain !== "string") return false;
  const trimmed = domain.trim().toLowerCase();
  const pattern =
    /^((([a-z0-9]([a-z0-9-]*[a-z0-9])?)\.)+[a-z]{2,}|localhost|(\d{1,3}\.){3}\d{1,3})$/i;

  return pattern.test(trimmed);
}
