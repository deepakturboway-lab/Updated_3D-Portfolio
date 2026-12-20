import { site } from "@/content/site";
import LocalTime from "./LocalTime";
import BackToTop from "./BackToTop";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner">
        <div className="footer__brand">
          <span className="brand__mark brand__mark--sm" aria-hidden="true">
            DR
          </span>
          <div>
            <strong>DEEPAK R</strong>
            <span>AI &amp; ML Student · © 2026</span>
          </div>
        </div>
        <p className="footer__note">
          Built with Next.js, React Three Fiber &amp; GSAP. Sunlit by day, snowing by night — {site.location}.
        </p>
        <div className="footer__meta">
          <LocalTime />
          <BackToTop />
        </div>
      </div>
    </footer>
  );
}
