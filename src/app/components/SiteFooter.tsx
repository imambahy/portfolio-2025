"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import { SiGithub, SiMedium } from "react-icons/si";
import { FaLinkedin } from "react-icons/fa6";
import HeroDoodle from "./HeroDoodle";
import { MEDIUM_PROFILE } from "@/lib/medium";

gsap.registerPlugin(ScrollTrigger);

const EMAIL = "imambahyp@gmail.com";
const LINKS = [
  { label: "GitHub", href: "https://github.com/imambahy", Icon: SiGithub },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/imambahyputra/", Icon: FaLinkedin },
  { label: "Medium", href: MEDIUM_PROFILE, Icon: SiMedium },
];

// End of the line: a full-bleed block in the inverted colours (blue in positive mode, paper in
// negative), with a big call to action, the contact details, the doodle waving goodbye and a
// "SEE YOU" stamp that thumps on when the footer arrives.
export default function SiteFooter() {
  const rootRef = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const q = gsap.utils.selector(root);
    const ctx = gsap.context(() => {
      gsap
        // plays once: scrolling back up must not un-stamp the footer
        .timeline({ scrollTrigger: { trigger: root, start: "top 80%", once: true } })
        .from(q(".footer__line"), { yPercent: 110, duration: 0.8, ease: "power3.out", stagger: 0.1 })
        .from(q(".footer__fade"), { y: 20, opacity: 0, duration: 0.5, stagger: 0.08 }, "-=0.4")
        .from(q(".footer__doodle"), { y: -50, opacity: 0, duration: 0.5, ease: "back.out(2)" }, "-=0.3")
        .from(q(".footer__stamp"), { scale: 2.6, opacity: 0, duration: 0.35, ease: "power4.in" }, "-=0.1")
        .to(q(".footer__stamp"), { x: 4, duration: 0.05, yoyo: true, repeat: 3 }); // the stamp's thump
    }, root);
    return () => ctx.revert();
  }, []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  // Native smooth scroll; on the home page ScrollSmoother follows the native position, so this
  // works there too without pulling ScrollSmoother into every page that has the footer.
  const backToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <footer ref={rootRef} id="contact" className="site-footer" aria-labelledby="footer-title">
      <div className="footer__inner">
        <p className="footer__kicker footer__fade">End of the line · thanks for riding</p>
        <HeroDoodle className="footer__doodle" />

        <h2 id="footer-title" className="footer__title">
          <span className="footer__mask">
            <span className="footer__line">Let&apos;s build</span>
          </span>
          <span className="footer__mask">
            <span className="footer__line">something.</span>
          </span>
        </h2>

        <div className="footer__contact footer__fade">
          <p className="footer__text">Have a project, an idea, or a gig I should hear about? My inbox is open.</p>
          <div className="footer__email">
            <a href={`mailto:${EMAIL}`} className="footer__email-link">
              {EMAIL}
            </a>
            <button type="button" className="footer__copy" onClick={copyEmail} aria-live="polite">
              {copied ? "Copied ✓" : "Copy"}
            </button>
          </div>
        </div>

        <div className="footer__find footer__fade">
          <p className="footer__kicker">Find me on</p>
          <ul className="footer__links">
            {LINKS.map(({ label, href, Icon }) => (
              <li key={label}>
                <a href={href} target="_blank" rel="noopener noreferrer">
                  <Icon aria-hidden="true" />
                  {label} ↗
                </a>
              </li>
            ))}
          </ul>
          <span className="footer__stamp" aria-hidden="true">
            See you!
          </span>
        </div>

        <div className="footer__bar">
          <p>
            © {new Date().getFullYear()} Imam Bahy Putra Susetyo
            <span className="footer__credit"> · Built with Next.js &amp; GSAP</span>
          </p>
          <button type="button" className="footer__top" onClick={backToTop}>
            Back to top ↑
          </button>
        </div>
      </div>
    </footer>
  );
}
