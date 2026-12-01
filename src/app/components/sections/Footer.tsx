"use client";
import { useEffect, useRef, useState } from "react";
import { SiGithub, SiMedium } from "react-icons/si";
import { FaLinkedin } from "react-icons/fa6";
import { gsap, ScrollSmoother, ScrollTrigger, SplitText } from "@/lib/gsap";
import { MEDIUM_PROFILE, SITE } from "@/lib/site";
import FaceDoodle from "../FaceDoodle";

// Section 06, the end of the page, "Booking": a full-bleed block in the inverted colours (blue on
// paper mode, paper on negative) with the big call to action, the email and the face nodding
// goodbye. Beside it hangs a backstage pass on its lanyard: it drops in as the footer arrives and
// from then on hangs like a pendulum, kept moving by a breeze and the odd gust, swung by the page's
// scroll and by the pointer brushing it. The links are on the pass.

const LINKS = [
  { label: "GitHub", href: SITE.sameAs[0], Icon: SiGithub },
  { label: "LinkedIn", href: SITE.sameAs[1], Icon: FaLinkedin },
  { label: "Medium", href: MEDIUM_PROFILE, Icon: SiMedium },
];

const PASS: [string, string][] = [
  ["Guest", "You"],
  ["Act", "Imam Bahy, fullstack web developer"],
  ["Doors", "Whenever you're ready"],
];
// a barcode: bar widths in px, fixed so it's the same on every visit
const BARS = [3, 1, 2, 1, 3, 2, 1, 1, 3, 1, 2, 2, 1, 3, 1, 2, 1, 1, 2, 3, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1];

export default function Footer() {
  const root = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);
  /** Gives the hanging pass a push (degrees per second); does nothing with reduced motion. */
  const push = useRef<(v: number) => void>(() => {});

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const q = gsap.utils.selector(el);
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const title = SplitText.create(q(".footer__title")[0], { type: "lines", mask: "lines", linesClass: "line" });
        const pass = q<HTMLElement>(".footer__pass")[0];
        gsap
          // plays once: scrolling back up must not take the pass down again
          .timeline({ scrollTrigger: { trigger: el, start: "top 70%", toggleActions: "play none none none" }, defaults: { ease: "settle" } })
          .from(title.lines, { yPercent: 110, duration: 1.1, stagger: 0.1 }, 0)
          .from(q(".footer__fade"), { y: 20, autoAlpha: 0, duration: 0.8, stagger: 0.08 }, 0.35)
          .from(q(".footer__doodle"), { y: -50, autoAlpha: 0, duration: 0.8, ease: "back.out(1.6)" }, 0.45)
          // the pass drops in on its lanyard, then swings until it settles
          .from(pass, { y: -160, autoAlpha: 0, duration: 0.7, ease: "power2.in" }, 0.2)
          .call(() => push.current(-55), undefined, 0.85);

        // The pass as a pendulum on its strap: a light spring with a little damping (about 0.6
        // swings a second), driven by a breeze, a gust every few seconds, and the scroll (the page
        // moves, the pass lags). It turns a little on the strap as it swings. Runs while in view.
        let [angle, speed, gust] = [0, 0, 2];
        push.current = (v) => void (speed += v);
        const seen = ScrollTrigger.create({ trigger: el, start: "top bottom", end: "bottom top" });
        const setTilt = gsap.quickSetter(pass, "rotation", "deg");
        const setTurn = gsap.quickSetter(pass, "rotationY", "deg");
        gsap.set(pass, { transformPerspective: 900 });
        const hang = (time: number, deltaMs: number) => {
          if (!seen.isActive) return;
          const dt = Math.min(deltaMs, 50) / 1000;
          if ((gust -= dt) <= 0) {
            speed += gsap.utils.random([-1, 1]) * gsap.utils.random(12, 28);
            gust = gsap.utils.random(3, 6);
          }
          const breeze = Math.sin(time * 0.8) * 2.2 + Math.sin(time * 2.1 + 1.3) * 1.2;
          speed += (-15 * angle - 0.9 * speed + breeze * 4 - seen.getVelocity() * 0.012) * dt;
          angle = gsap.utils.clamp(-24, 24, angle + speed * dt);
          setTilt(angle);
          setTurn(gsap.utils.clamp(-25, 25, speed * 0.35));
        };
        gsap.ticker.add(hang);
        // the face nods goodbye
        gsap.to(q(".footer__doodle"), { rotation: -6, transformOrigin: "50% 90%", duration: 0.9, ease: "sine.inOut", yoyo: true, repeat: -1 });
        // as the blue block slides up over the page, its content rises a little slower
        gsap.fromTo(q(".footer__inner"), { yPercent: 12 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "top 25%", scrub: 1 } });
        return () => {
          gsap.ticker.remove(hang);
          push.current = () => {};
          title.revert();
        };
      });
    }, el);
    return () => ctx.revert();
  }, []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${SITE.email}`;
    }
  };

  // brushing the pass with the pointer pushes it away from the side it was touched
  const brush = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    push.current(e.clientX < r.left + r.width / 2 ? -35 : 35);
  };

  const backToTop = () => {
    const smoother = ScrollSmoother.get();
    if (smoother) smoother.scrollTo(0, true);
    else window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer ref={root} id="contact" className="site-footer" aria-labelledby="footer-title">
      <div className="footer__inner">
        <p className="footer__kicker label footer__fade">Booking · thanks for listening this far</p>
        <FaceDoodle className="footer__doodle" />

        <h2 id="footer-title" className="footer__title display">
          Let&apos;s build
          <br />
          something.
        </h2>

        <div className="footer__contact footer__fade">
          <p className="footer__text">Have a project, an idea, or a gig I should hear about? Book a session: my inbox is open.</p>
          <div className="footer__email">
            <a href={`mailto:${SITE.email}`} className="footer__email-link">
              {SITE.email}
            </a>
            <button type="button" className="footer__copy label" onClick={copyEmail} aria-live="polite">
              {copied ? "Copied ✓" : "Copy"}
            </button>
          </div>
        </div>

        <div className="footer__hang">
          <div className="footer__pass" onPointerEnter={brush}>
            <span className="pass__strap label" aria-hidden="true">
              All access · All access · All access
            </span>
            <span className="pass__clip" aria-hidden="true" />
            <section className="pass" aria-label="Backstage pass">
              <span className="pass__hole" aria-hidden="true" />
              <p className="pass__head label">Backstage pass · Track Record {new Date().getFullYear()}</p>
              <p className="pass__access display">All access</p>
              <dl className="pass__fields">
                {PASS.map(([k, v]) => (
                  <div key={k}>
                    <dt className="label">{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="pass__label label">Find me at</p>
              <ul className="pass__links">
                <li>
                  <a href={`mailto:${SITE.email}`}>Email</a>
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
              <div className="pass__code" aria-hidden="true">
                <span className="pass__bars">
                  {BARS.map((w, k) => (
                    <i key={k} style={{ width: w }} />
                  ))}
                </span>
                <span className="label">No. TR-{new Date().getFullYear()}</span>
              </div>
            </section>
          </div>
        </div>

        <div className="footer__bar label">
          <p>
            © {new Date().getFullYear()} {SITE.fullName}
            <span className="footer__credit"> · Built with Next.js &amp; GSAP</span>
          </p>
          <button type="button" className="footer__top label" onClick={backToTop}>
            Back to top ↑
          </button>
        </div>
      </div>
    </footer>
  );
}
