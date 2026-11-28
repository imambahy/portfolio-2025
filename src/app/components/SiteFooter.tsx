"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import { SiGithub, SiMedium } from "react-icons/si";
import { FaLinkedin } from "react-icons/fa6";
import HeroDoodle from "./HeroDoodle";
import { MEDIUM_PROFILE } from "@/lib/site";

gsap.registerPlugin(ScrollTrigger);

const EMAIL = "imambahyp@gmail.com";
const LINKS = [
  { label: "GitHub", href: "https://github.com/imambahy", Icon: SiGithub },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/imambahyputra/", Icon: FaLinkedin },
  { label: "Medium", href: MEDIUM_PROFILE, Icon: SiMedium },
];

// End of the page, "Booking": a full-bleed block in the inverted colours (blue in positive mode,
// paper in negative) with the big call to action, the email, and the doodle waving goodbye. Beside
// it, a receipt from the studio's till (the cashier inside the studio asks the same thing): it
// prints out of the slot as the footer arrives, carries the links as ways to "pay", and gets a
// "SEE YOU" stamp that thumps on.

const RECEIPT: [string, string][] = [
  ["1x Fullstack engineer", "✓"],
  ["1x Ide lo", "?"],
  ["1x Kopi", "gratis"],
];
// a barcode: bar widths in px, fixed so it's the same on every visit
const BARS = [3, 1, 2, 1, 3, 2, 1, 1, 3, 1, 2, 2, 1, 3, 1, 2, 1, 1, 2, 3, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1];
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
        .from(q(".footer__line"), { yPercent: 110, duration: 1.1, ease: "expo.out", stagger: 0.1 })
        .from(q(".footer__fade"), { y: 20, opacity: 0, duration: 0.8, ease: "expo.out", stagger: 0.08 }, "-=0.7")
        .from(q(".footer__doodle"), { y: -50, opacity: 0, duration: 0.8, ease: "expo.out" }, "-=0.6")
        // the receipt prints out of the till's slot, then gets stamped
        .from(q(".receipt"), { yPercent: -100, duration: 1.4, ease: "steps(14)" }, 0.2)
        .from(q(".footer__stamp"), { scale: 2.6, opacity: 0, duration: 0.35, ease: "power4.in" }, "-=0.1")
        .to(q(".footer__stamp"), { x: 4, duration: 0.05, yoyo: true, repeat: 3 }); // the stamp's thump
      // with the scroll: as the blue block slides up over the page, its content rises a little slower
      gsap.fromTo(q(".footer__inner"), { yPercent: 16 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: root, start: "top bottom", end: "top 25%", scrub: 1 } });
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
        <p className="footer__kicker footer__fade">(Booking) · thanks for listening this far</p>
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
          <p className="footer__text">Have a project, an idea, or a gig I should hear about? Book a session: my inbox is open.</p>
          <div className="footer__email">
            <a href={`mailto:${EMAIL}`} className="footer__email-link">
              {EMAIL}
            </a>
            <button type="button" className="footer__copy" onClick={copyEmail} aria-live="polite">
              {copied ? "Copied ✓" : "Copy"}
            </button>
          </div>
        </div>

        <div className="footer__till">
          <div className="footer__slot" aria-hidden="true" />
          <div className="footer__paper">
            <section className="receipt" aria-label="Receipt from the studio">
              <p className="receipt__shop">Rekam Jejak · Kasir</p>
              <p className="receipt__meta">Buka kadang sampai subuh · No. RJ-{new Date().getFullYear()}</p>
              <hr />
              <ul className="receipt__items">
                {RECEIPT.map(([item, price]) => (
                  <li key={item}>
                    <span>{item}</span>
                    <span className="receipt__dots" aria-hidden="true" />
                    <span>{price}</span>
                  </li>
                ))}
              </ul>
              <hr />
              <p className="receipt__total">
                <span>Total</span>
                <span className="receipt__dots" aria-hidden="true" />
                <span>ngobrol dulu</span>
              </p>
              <hr />
              <p className="receipt__label">Bayar via</p>
              <ul className="receipt__pay">
                <li>
                  <a href={`mailto:${EMAIL}`}>Email</a>
                </li>
                {LINKS.map(({ label, href, Icon }) => (
                  <li key={label}>
                    <a href={href} target="_blank" rel="noopener noreferrer">
                      <Icon aria-hidden="true" />
                      {label} ↗
                    </a>
                  </li>
                ))}
              </ul>
              <div className="receipt__barcode" aria-hidden="true">
                {BARS.map((w, k) => (
                  <i key={k} style={{ width: w }} />
                ))}
              </div>
              <p className="receipt__thanks">Terima kasih sudah mampir!</p>
              <span className="footer__stamp" aria-hidden="true">
                See you!
              </span>
            </section>
          </div>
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
