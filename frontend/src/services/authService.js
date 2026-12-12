const STORAGE_KEY = "shoponline_mock_user";

const DEFAULT_USERS = {
  CUSTOMER: {
    role: "CUSTOMER",
    customerId: 1,
    name: "Nguyễn Tuấn Anh",
    email: "tuananh.nguyen@example.com",
  },
  ADMIN: {
    role: "ADMIN",
    customerId: 1,
    name: "Quản trị viên (Admin)",
    email: "admin@shoponline.vn",
  },
};

export const authService = {
  getCurrentUser() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore storage errors
    }
    return DEFAULT_USERS.CUSTOMER;
  },

  loginAs(role, customer = null) {
    const normalizedRole = role === "ADMIN" ? "ADMIN" : "CUSTOMER";
    const user =
      normalizedRole === "ADMIN"
        ? { ...DEFAULT_USERS.ADMIN }
        : {
            role: "CUSTOMER",
            customerId: customer?.id || 1,
            name: customer?.fullName || DEFAULT_USERS.CUSTOMER.name,
            email: customer?.email || DEFAULT_USERS.CUSTOMER.email,
          };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    window.dispatchEvent(new CustomEvent("auth-changed", { detail: user }));
    return user;
  },

  logout() {
    localStorage.removeItem(STORAGE_KEY);
    const fallback = DEFAULT_USERS.CUSTOMER;
    window.dispatchEvent(new CustomEvent("auth-changed", { detail: fallback }));
    return fallback;
  },
};
