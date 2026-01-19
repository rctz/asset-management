import React, { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "../ui";

interface HeaderProps {
  user?: {
    name: string;
    email: string;
  } | null;
  onLogout?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ user, onLogout }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { to: "/inventory", label: "คลังสินทรัพย์" },
    { to: "/borrowings", label: "การยืม-คืน" },
    { to: "/history", label: "ประวัติ" },
  ];

  return (
    <header className="glass-effect sticky top-0 z-40 shadow-sm">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2.5 group">
              <div className="relative">
                <svg
                  className="w-8 h-8 text-accent-600 transform group-hover:scale-110 transition-transform duration-200"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
              <div className="hidden sm:block">
                <span className="text-lg font-bold text-gray-900 tracking-tight">
                  Asset System
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="text-gray-600 hover:text-accent-600 hover:bg-accent-50 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200"
                activeProps={{
                  className: "text-accent-700 bg-accent-50 font-semibold",
                }}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Desktop User Menu */}
          <div className="hidden md:flex items-center space-x-3">
            {user ? (
              <>
                <div className="text-right mr-2">
                  <p className="text-sm font-semibold text-gray-900">
                    {user.name}
                  </p>
                  <p className="text-xs text-gray-500">{user.email}</p>
                </div>
                <Button variant="ghost" size="sm" onClick={onLogout}>
                  ออกจากระบบ
                </Button>
              </>
            ) : (
              <div className="flex items-center space-x-2">
                <Link to="/auth/login">
                  <Button variant="ghost" size="sm">
                    เข้าสู่ระบบ
                  </Button>
                </Link>
                <Link to="/auth/register">
                  <Button variant="primary" size="sm">
                    สมัครสมาชิก
                  </Button>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex md:hidden items-center space-x-2">
            {user && (
              <div className="text-right mr-2">
                <p className="text-sm font-medium text-gray-900">{user.name}</p>
              </div>
            )}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="inline-flex items-center justify-center p-2 rounded-xl text-gray-600 hover:text-accent-600 hover:bg-accent-50 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-accent-500"
            >
              <span className="sr-only">เปิดเมนู</span>
              {mobileMenuOpen ? (
                <svg
                  className="block h-6 w-6"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg
                  className="block h-6 w-6"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-gray-200 bg-white/95 backdrop-blur-lg">
          <div className="px-4 pt-2 pb-4 space-y-1">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="block px-4 py-2.5 text-base font-medium text-gray-600 hover:text-accent-600 hover:bg-accent-50 rounded-xl transition-all duration-200"
                activeProps={{
                  className: "text-accent-700 bg-accent-50 font-semibold",
                }}
                onClick={() => setMobileMenuOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            {!user && (
              <>
                <Link
                  to="/auth/login"
                  className="block px-4 py-2.5 text-base font-medium text-gray-600 hover:text-accent-600 hover:bg-accent-50 rounded-xl transition-all duration-200"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  เข้าสู่ระบบ
                </Link>
                <Link
                  to="/auth/register"
                  className="block px-4 py-2.5 text-base font-medium text-accent-600 bg-accent-50 hover:bg-accent-100 rounded-xl transition-all duration-200"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  สมัครสมาชิก
                </Link>
              </>
            )}
            {user && (
              <button
                onClick={() => {
                  onLogout?.();
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left px-4 py-2.5 text-base font-medium text-gray-600 hover:text-danger-600 hover:bg-danger-50 rounded-xl transition-all duration-200"
              >
                ออกจากระบบ
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
