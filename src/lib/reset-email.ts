// The email typed on /forgot-password is needed again on /verify-code (resend) and /reset-password.
const KEY = "freshcart-reset-email";

export const saveResetEmail = (email: string) => sessionStorage.setItem(KEY, email);
export const readResetEmail = () => (typeof window === "undefined" ? "" : sessionStorage.getItem(KEY) ?? "");
export const clearResetEmail = () => sessionStorage.removeItem(KEY);
