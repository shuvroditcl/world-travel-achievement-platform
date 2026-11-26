export const MIN_PASSWORD_LENGTH = 8;

const SPECIAL_CHARACTERS =
  "!@#$%^&*()_+-=[]{};'\\:\"|<>?,./`~";

export function getPasswordRequirements(password: string) {
  return [
    {
      id: "length",
      label: `At least ${MIN_PASSWORD_LENGTH} characters`,
      met: password.length >= MIN_PASSWORD_LENGTH,
    },
    {
      id: "uppercase",
      label: "At least one uppercase letter (A-Z)",
      met: /[A-Z]/.test(password),
    },
    {
      id: "lowercase",
      label: "At least one lowercase letter (a-z)",
      met: /[a-z]/.test(password),
    },
    {
      id: "number",
      label: "At least one number (0-9)",
      met: /[0-9]/.test(password),
    },
    {
      id: "special",
      label: "At least one special character",
      met: [...password].some((character) =>
        SPECIAL_CHARACTERS.includes(character)
      ),
    },
  ];
}

export function isPasswordValid(password: string): boolean {
  return getPasswordRequirements(password).every(
    (requirement) => requirement.met
  );
}