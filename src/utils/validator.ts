export const isStrongPassword = (password: string): boolean => {
  // Minimal 8 karakter, huruf besar & kecil, angka, simbol
  const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;
  return regex.test(password);
};

export const passwordStrengthMessage = () =>
  "Password must be at least 8 characters, include uppercase, lowercase, number, and special character";
