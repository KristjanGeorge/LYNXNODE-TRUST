export const authLib = {
  getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('trust_jwt');
  },

  setToken(token: string) {
    localStorage.setItem('trust_jwt', token);
  },

  clearToken() {
    localStorage.removeItem('trust_jwt');
    localStorage.removeItem('trust_operator');
  },

  getOperator() {
    if (typeof window === 'undefined') return null;
    const raw = localStorage.getItem('trust_operator');
    if (!raw) return null;
    try { return JSON.parse(raw); } catch { return null; }
  },

  setOperator(op: unknown) {
    localStorage.setItem('trust_operator', JSON.stringify(op));
  },

  isAuthenticated(): boolean {
    return !!this.getToken();
  },
};
