import Link from "next/link";
import ThemeToggle from "./ThemeToggle";
import { HeaderAutoHide, HeaderClock, HeaderLinks, HeaderNowPlaying } from "./HeaderNav";

// Fixed site header in three small columns, like a printed masthead: name, section index, local time.
// Shared by the home page and the other pages.
export default function Navbar() {
  return (
    <header className="site-header">
      <Link href="/" className="site-header__name">
        Imam Bahy Putra Susetyo
        <span>Fullstack software engineer</span>
      </Link>
      <HeaderLinks />
      <div className="site-header__right">
        <HeaderNowPlaying />
        <HeaderClock />
        <ThemeToggle />
      </div>
      <HeaderAutoHide />
    </header>
  );
}
