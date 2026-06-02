import { NavLink, useNavigate } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";

interface ShellProps {
  children: React.ReactNode;
  compact?: boolean;
}

export default function Shell({ children, compact = false }: ShellProps) {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  if (compact) {
    return <main>{children}</main>;
  }

  return (
    <div className="min-h-screen bg-white text-slate-800">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 border-r border-slate-200 bg-white lg:block">
        <button
          type="button"
          onClick={() => navigate("/dashboard")}
          className="flex h-24 w-full items-center px-8 text-left"
        >
          <span className="text-4xl font-black tracking-normal text-blue-600">
            PrepRoute
          </span>
        </button>
        <nav className="space-y-2 px-4">
          <NavItem to="/dashboard" icon="D">
            Dashboard
          </NavItem>
          <NavItem to="/tests/create" icon="T">
            Test Creation
          </NavItem>
          <NavItem to="/dashboard" icon="R">
            Test Tracking
          </NavItem>
        </nav>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-10 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-8">
          <div className="hidden w-full max-w-md items-center gap-3 rounded-lg border border-slate-200 px-3 py-2 text-slate-400 md:flex">
            <span aria-hidden="true" className="font-semibold">S</span>
            <span className="text-sm">Search tests</span>
          </div>
          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            className="text-2xl font-black text-blue-600 lg:hidden"
          >
            PrepRoute
          </button>
          <div className="ml-auto flex items-center gap-4">
            <button
              type="button"
              aria-label="Notifications"
              className="relative grid h-11 w-11 place-items-center rounded-full border border-slate-200 text-slate-700"
            >
              <span aria-hidden="true" className="font-semibold">N</span>
              <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-emerald-500" />
            </button>
            <div className="hidden items-center gap-3 sm:flex">
              <div className="grid h-12 w-12 place-items-center rounded-full border border-amber-300 bg-amber-100 text-xl">
                A
              </div>
              <div>
                <p className="text-lg font-semibold text-slate-800">
                  {user?.name || "Alex Wando"}
                </p>
                <p className="text-sm text-slate-500">{user?.role || "Admin"}</p>
              </div>
              <span className="text-slate-500" aria-hidden="true">v</span>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="grid h-11 w-11 place-items-center rounded-full border border-slate-200 text-slate-600"
              aria-label="Logout"
              title="Logout"
            >
              <span aria-hidden="true" className="font-semibold">L</span>
            </button>
          </div>
        </header>
        <main className="min-h-[calc(100vh-5rem)] px-5 py-8 sm:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}

interface NavItemProps {
  to: string;
  icon: string;
  children: React.ReactNode;
}

function NavItem({ to, icon, children }: NavItemProps) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex items-center gap-3 rounded-lg px-4 py-3 text-base font-medium ${
          isActive
            ? "bg-blue-50 text-blue-700 shadow-[inset_4px_0_0_#4f6df5]"
            : "text-slate-500 hover:bg-slate-50 hover:text-slate-700"
        }`
      }
    >
      <span className="grid h-6 w-6 place-items-center rounded border border-current text-xs">
        {icon}
      </span>
      {children}
    </NavLink>
  );
}
