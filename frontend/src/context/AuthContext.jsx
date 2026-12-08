import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);
const STORAGE_KEY = 'swiftparcel_auth';

function decodeJwtPayload(token) {
  try {
    const payloadPart = token.split('.')[1];
    if (!payloadPart) return null;
    const base64 = payloadPart.replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(base64));
  } catch {
    return null;
  }
}

function loadStoredAuth() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { customer: null, token: null, role: null };

    const parsed = JSON.parse(raw);
    if (!parsed?.token) return { customer: null, token: null, role: null };

    const decoded = decodeJwtPayload(parsed.token);
    if (decoded?.exp && decoded.exp * 1000 < Date.now()) {
      localStorage.removeItem(STORAGE_KEY);
      return { customer: null, token: null, role: null };
    }

    const role = parsed.role || parsed.customer?.role || decoded?.role || null;
    const customer = parsed.customer
      ? {
          id: parsed.customer.id || decoded?.id || null,
          name: parsed.customer.name || '',
          email: parsed.customer.email || '',
          role,
        }
      : null;

    return {
      customer,
      token: parsed.token,
      role,
    };
  } catch {
    return { customer: null, token: null, role: null };
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(loadStoredAuth);

  function login(customerData, jwtToken) {
    const decoded = decodeJwtPayload(jwtToken);
    const resolvedRole = customerData?.role || decoded?.role || 'customer';

    const storedCustomer = {
      id: customerData?.id || decoded?.id || null,
      name: customerData?.name || '',
      email: customerData?.email || '',
      role: resolvedRole,
    };

    const nextAuth = {
      customer: storedCustomer,
      token: jwtToken,
      role: resolvedRole,
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextAuth));
    setAuth(nextAuth);
  }

  function logout() {
    localStorage.removeItem(STORAGE_KEY);
    setAuth({ customer: null, token: null, role: null });
  }

  return (
    <AuthContext.Provider value={{ ...auth, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
