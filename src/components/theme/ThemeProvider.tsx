import { ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { ThemeProvider as NextThemesProvider } from "next-themes";

interface ThemeProviderProps {
  children: ReactNode;
}

type Space = "citizen" | "municipal" | "superadmin";

function readUserId(
  storage: Storage,
  roleKey: string,
  userKey: string,
  expectedRole: string,
): string {
  if (storage.getItem(roleKey) !== expectedRole) return "guest";
  try {
    const stored = storage.getItem(userKey);
    const user = stored ? JSON.parse(stored) : null;
    return user?.id ? String(user.id) : "guest";
  } catch {
    return "guest";
  }
}

function getThemeStorageKey(pathname: string): string {
  if (typeof window === "undefined") return "cityfix-theme-citizen-guest";

  let space: Space = "citizen";
  let userId = "guest";

  if (pathname.startsWith("/municipal")) {
    space = "municipal";
    userId = readUserId(
      sessionStorage,
      "municipal_role",
      "municipal_user",
      "municipal_admin",
    );
  } else if (pathname.startsWith("/superadmin")) {
    space = "superadmin";
    userId = readUserId(localStorage, "admin_role", "admin_user", "super_admin");
  } else {
    userId = readUserId(sessionStorage, "citizen_role", "citizen_user", "citizen");
  }

  return `cityfix-theme-${space}-${userId}`;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const { pathname } = useLocation();
  const storageKey = getThemeStorageKey(pathname);

  return (
    <NextThemesProvider
      key={storageKey}
      attribute="class"
      defaultTheme="dark"
      enableSystem={false}
      disableTransitionOnChange
      storageKey={storageKey}
    >
      {children}
    </NextThemesProvider>
  );
}
