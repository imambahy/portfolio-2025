import Link from "next/link";
import ThemeToggle from "./ThemeToggle";

// Fixed site header, shared by the home page and article pages.
export default function Navbar() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/90 backdrop-blur-sm border-b border-foreground/10">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <nav className="flex justify-between items-center w-full">
          {/* Left - Name */}
          <Link
            href="/"
            className="text-sm animate-fade-in-left"
          >
            IMAM
            <br />
            BAHY
          </Link>

          {/* Center - Title */}
          <div className="hidden sm:block text-sm animate-fade-in-up text-center">
            FULLSTACK DEVELOPER
            <br />
            FOLIO // {new Date().getFullYear()}
          </div>

          {/* Right - Contact Button */}
          <div className="animate-fade-in-right flex items-center gap-3">
            <ThemeToggle />
            <a
              href="mailto:imambahyp@gmail.com"
              className="btn-outline text-xs"
            >
              CONTACT
            </a>
          </div>
        </nav>
      </div>
    </header>
  );
}
