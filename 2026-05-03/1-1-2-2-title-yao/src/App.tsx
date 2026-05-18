import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import gsap from "gsap";
import Hls from "hls.js";
import { ArrowRight, ExternalLink, Globe, Instagram, Mail, Twitter } from "lucide-react";
import BorderGlow from "./components/BorderGlow.jsx";
import ProfileCard from "./components/ProfileCard.jsx";
import ReactBitsCircularGallery from "./components/ReactBitsCircularGallery.jsx";
import { contact, explorationItems, roles, selectedWorks } from "./data/portfolio.js";

const HLS_SOURCE = "https://stream.mux.com/Aa02T7oM1wH5Mk5EEVDYhbZ1ChcdhRsS2m1NYyx4Ua1g.m3u8";
const SECTION_IDS = ["home", "about", "explorations", "work", "contact"];
type SectionId = (typeof SECTION_IDS)[number];

function BackgroundVideo({ className = "", flipped = false }: { className?: string; flipped?: boolean }) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;
    let hls: Hls | null = null;
    const markReady = () => video.classList.add("is-ready");
    const markFailed = () => setFailed(true);
    if (Hls.isSupported()) {
      hls = new Hls({ enableWorker: true, lowLatencyMode: true });
      hls.loadSource(HLS_SOURCE);
      hls.attachMedia(video);
      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (data.fatal) markFailed();
      });
    } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = HLS_SOURCE;
    } else {
      markFailed();
    }
    video.addEventListener("canplay", markReady);
    video.addEventListener("error", markFailed);
    return () => {
      video.removeEventListener("canplay", markReady);
      video.removeEventListener("error", markFailed);
      hls?.destroy();
    };
  }, []);

  return (
    <>
      {!failed && <video ref={videoRef} className={"hls-video " + (flipped ? "is-flipped " : "") + className} autoPlay muted loop playsInline preload="auto" aria-hidden="true" />}
      <img className="hero-person-cinematic" src="/assets/images/hero-person-cinematic.png" alt="" aria-hidden="true" />
    </>
  );
}

function LoadingScreen({ onComplete }: { onComplete: () => void }) {
  const [count, setCount] = useState(0);
  const [wordIndex, setWordIndex] = useState(0);
  const words = ["Design", "Create", "Inspire"];

  useEffect(() => {
    const startedAt = performance.now();
    let frameId = 0;
    const tick = (now: number) => {
      const progress = Math.min((now - startedAt) / 2700, 1);
      setCount(Math.round(progress * 100));
      if (progress < 1) frameId = requestAnimationFrame(tick);
      else window.setTimeout(onComplete, 400);
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [onComplete]);

  useEffect(() => {
    const interval = window.setInterval(() => setWordIndex((value) => (value + 1) % words.length), 900);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <motion.div className="loading-screen" exit={{ opacity: 0, y: -18 }} transition={{ duration: 0.55, ease: [0.25, 0.1, 0.25, 1] }}>
      <motion.p className="loading-label" initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>Portfolio</motion.p>
      <div className="loading-word-wrap"><AnimatePresence mode="wait"><motion.span key={words[wordIndex]} className="loading-word" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -20, opacity: 0 }} transition={{ duration: 0.35 }}>{words[wordIndex]}</motion.span></AnimatePresence></div>
      <div className="loading-count">{String(count).padStart(3, "0")}</div>
      <div className="loading-progress"><span className="accent-gradient" style={{ transform: "scaleX(" + count / 100 + ")" }} /></div>
    </motion.div>
  );
}

function PortfolioNav({ active, onNavigate }: { active: SectionId; onNavigate: (id: SectionId) => void }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 100);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);
  const links = [
    { id: "home" as SectionId, label: "Home" },
    { id: "work" as SectionId, label: "Work" },
    { id: "explorations" as SectionId, label: "Explore" },
  ];
  return (
    <nav className={"portfolio-nav " + (scrolled ? "is-scrolled" : "")} aria-label="Main navigation">
      <div className="portfolio-nav-inner">
        <button className="logo-ring" type="button" onClick={() => onNavigate("home")} aria-label="Back to home"><span>YA</span></button>
        <span className="nav-divider" aria-hidden="true" />
        <div className="nav-links">{links.map((link) => <button className={active === link.id ? "active" : ""} key={link.id} type="button" onClick={() => onNavigate(link.id)}>{link.label}</button>)}</div>
        <span className="nav-divider" aria-hidden="true" />
        <button className="say-hi" type="button" onClick={() => onNavigate("contact")}><span>Say hi</span><ExternalLink size={14} aria-hidden="true" /></button>
      </div>
    </nav>
  );
}

function SnapScrollShell({ children, onActiveChange }: { children: ReactNode; onActiveChange: (id: SectionId) => void }) {
  const lockRef = useRef(false);
  const touchStartRef = useRef<number | null>(null);
  useEffect(() => {
    const sections = SECTION_IDS.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const isInsideGallery = (target: EventTarget | null) => target instanceof Element && Boolean(target.closest(".react-bits-gallery-shell"));
    const activeIndex = () => {
      const viewportCenter = window.scrollY + window.innerHeight / 2;
      const index = sections.findIndex((section) => section.offsetTop <= viewportCenter && section.offsetTop + section.offsetHeight > viewportCenter);
      return Math.max(0, index);
    };
    const move = (direction: number) => {
      if (lockRef.current || document.querySelector(".lightbox")) return;
      const nextIndex = Math.min(Math.max(activeIndex() + direction, 0), sections.length - 1);
      lockRef.current = true;
      sections[nextIndex]?.scrollIntoView({ behavior: "smooth", block: "start" });
      window.setTimeout(() => { lockRef.current = false; }, 760);
    };
    const handleWheel = (event: WheelEvent) => {
      if (isInsideGallery(event.target) || event.defaultPrevented || Math.abs(event.deltaY) < 18) return;
      event.preventDefault();
      move(event.deltaY > 0 ? 1 : -1);
    };
    const handleKey = (event: KeyboardEvent) => {
      if (["ArrowDown", "PageDown", " "].includes(event.key)) { event.preventDefault(); move(1); }
      if (["ArrowUp", "PageUp"].includes(event.key)) { event.preventDefault(); move(-1); }
    };
    const handleTouchStart = (event: TouchEvent) => {
      if (isInsideGallery(event.target)) return;
      touchStartRef.current = event.touches[0]?.clientY ?? null;
    };
    const handleTouchEnd = (event: TouchEvent) => {
      if (isInsideGallery(event.target) || touchStartRef.current === null) return;
      const endY = event.changedTouches[0]?.clientY ?? touchStartRef.current;
      const delta = touchStartRef.current - endY;
      if (Math.abs(delta) > 46) move(delta > 0 ? 1 : -1);
      touchStartRef.current = null;
    };
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible?.target.id && SECTION_IDS.includes(visible.target.id)) onActiveChange(visible.target.id as SectionId);
    }, { threshold: [0.45, 0.65, 0.85] });
    sections.forEach((section) => observer.observe(section));
    window.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("keydown", handleKey);
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchend", handleTouchEnd, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("keydown", handleKey);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchend", handleTouchEnd);
    };
  }, [onActiveChange]);
  return <main className="site-shell snap-shell">{children}</main>;
}

function HeroSection({ onNavigate }: { onNavigate: (id: SectionId) => void }) {
  const heroRef = useRef<HTMLElement | null>(null);
  const [roleIndex, setRoleIndex] = useState(0);
  useEffect(() => {
    const interval = window.setInterval(() => setRoleIndex((value) => (value + 1) % roles.length), 2000);
    return () => window.clearInterval(interval);
  }, []);
  useLayoutEffect(() => {
    const context = gsap.context(() => {
      gsap.timeline({ defaults: { ease: "power3.out" } }).fromTo(".name-reveal", { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 1.2, delay: 0.1 }).fromTo(".blur-in", { opacity: 0, filter: "blur(10px)", y: 20 }, { opacity: 1, filter: "blur(0px)", y: 0, duration: 1, stagger: 0.1 }, 0.3);
    }, heroRef);
    return () => context.revert();
  }, []);
  return (
    <section ref={heroRef} className="snap-section hero-section hero-glass-section" id="home" aria-label="YAO portfolio hero">
      <BackgroundVideo />
      <div className="hero-cinematic-overlay" aria-hidden="true" /><div className="hero-bottom-fade" aria-hidden="true" />
      <div className="hero-content hero-glass-content"><p className="eyebrow blur-in">COLLECTION '26</p><h1 className="hero-title name-reveal">YAO <span>Design</span></h1><p className="hero-role blur-in">A <span key={roleIndex}>{roles[roleIndex]}</span> building digital experiences.</p><p className="hero-description blur-in">专注 UI 设计、运营玩法与 AIGC 视觉表达，把复杂系统打磨成清晰、可感知的体验。</p><div className="hero-ctas blur-in"><button className="solid-pill" type="button" onClick={() => onNavigate("work")}>See Works</button><button className="outline-pill" type="button" onClick={() => onNavigate("contact")}>Reach out</button></div></div>
      <button className="scroll-indicator" type="button" onClick={() => onNavigate("about")} aria-label="Scroll to about"><span>SCROLL</span><i aria-hidden="true" /></button>
    </section>
  );
}

function SectionHeader({ eyebrow, title, description }: { eyebrow: string; title: ReactNode; description?: string }) {
  return <motion.div className="modern-section-header" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1] }} viewport={{ once: true, margin: "-100px" }}><div className="header-eyebrow"><span /><p>{eyebrow}</p></div><h2>{title}</h2>{description ? <p className="section-description">{description}</p> : null}</motion.div>;
}

function AboutSection({ onContactClick }: { onContactClick: () => void }) {
  return <section className="snap-section content-section about-section" id="about"><div className="section-container about-grid"><BorderGlow className="about-copy" edgeSensitivity={37} glowColor="40 80 80" backgroundColor="#120F17" borderRadius={32} glowRadius={49} glowIntensity={1} coneSpread={25} animated={false} colors={["#c084fc", "#f472b6", "#38bdf8"]}><p className="eyebrow">About</p><h2>YAO</h2><p>我是 YAO，一名关注产品体验、运营增长和视觉系统的 UI 设计师。过往项目覆盖移动端改版、活动玩法、品牌升级与 AIGC 内容实验，擅长把业务目标拆成清晰的界面路径与可执行的设计方案。</p></BorderGlow><ProfileCard className="portrait-media" avatarUrl="/assets/images/yao-portrait.jpg" miniAvatarUrl="/assets/images/yao-portrait.jpg" name="YAO" title="UI Designer Expert" handle="yao_design" status="Available" contactText="Contact" showUserInfo enableTilt behindGlowEnabled behindGlowColor="rgba(247, 147, 26, 0.58)" innerGradient="linear-gradient(145deg,#60496e8c 0%,#f7931a33 100%)" onContactClick={onContactClick} /></div></section>;
}

function SelectedWorks() {
  const navigateToProject = (href: string) => { window.location.href = href; };
  const handleCardKeyDown = (event: KeyboardEvent<HTMLElement>, href: string) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      navigateToProject(href);
    }
  };

  return (
    <section className="snap-section content-section selected-section" id="work">
      <div className="section-container">
        <div className="section-header-row">
          <SectionHeader eyebrow="SELECTED WORK" title="Featured projects" description="从概念、体验路径到视觉落地，一组能代表 YAO 工作方式的项目。" />
          <a className="view-all-button" href="/works" target="_blank" rel="noreferrer">
            View all work <ArrowRight size={16} aria-hidden="true" />
          </a>
        </div>
        <div className="selected-projects-grid">
          {selectedWorks.map((work, index) => (
            <article
              className="selected-project-card"
              key={work.id}
              role="link"
              tabIndex={0}
              aria-label={`查看${work.title}项目详情`}
              onClick={() => navigateToProject(work.href)}
              onKeyDown={(event) => handleCardKeyDown(event, work.href)}
            >
              <div className="project-grid-texture" aria-hidden="true" />
              <div className="selected-project-content">
                {index === 0 ? <p>{work.label}</p> : null}
                <h3>{work.title}</h3>
                {work.cta ? (
                  <a className="selected-project-button" href={work.href} onClick={(event) => event.stopPropagation()}>
                    {work.cta}
                  </a>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function ExplorationsGallery() {
  const galleryItems = useMemo(() => explorationItems.map((item) => ({ image: item.src, text: item.title })), []);
  return <section className="snap-section content-section explorations-section react-bits-explorations" id="explorations"><div className="section-container react-bits-explorations-container"><div className="react-bits-explorations-header"><SectionHeader eyebrow="Explorations" title={<>Visual <em>playground</em></>} description="把界面、品牌、影像和 AI 生成作为一组持续演进的视觉实验。" /><button className="outline-pill compact" type="button">Dribbble <ExternalLink size={14} aria-hidden="true" /></button></div><div className="react-bits-gallery-shell"><ReactBitsCircularGallery items={galleryItems} bend={3} borderRadius={0.09} scrollSpeed={2.4} scrollEase={0.06} textColor="#ffffff" /></div></div></section>;
}

function ContactFooter() {
  return <section className="snap-section contact-footer" id="contact"><BackgroundVideo flipped /><div className="contact-overlay" aria-hidden="true" /><div className="marquee" aria-hidden="true"><div>BUILDING THE FUTURE • BUILDING THE FUTURE • BUILDING THE FUTURE • BUILDING THE FUTURE • </div></div><div className="contact-content"><p className="eyebrow">Contact</p><h2>Let's build the next <em>experience</em>.</h2><a className="email-button" href={"mailto:" + contact.email}><Mail size={18} aria-hidden="true" />{contact.email}</a></div><footer className="footer-bar"><div>{contact.socials.map((social) => <a key={social} href="#home">{social}</a>)}</div><p><span aria-hidden="true" /> Available for projects</p></footer></section>;
}

function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [active, setActive] = useState<SectionId>("home");
  const navigateTo = (id: SectionId) => { document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }); };
  return <><AnimatePresence>{isLoading && <LoadingScreen onComplete={() => setIsLoading(false)} />}</AnimatePresence><PortfolioNav active={active} onNavigate={navigateTo} /><SnapScrollShell onActiveChange={setActive}><HeroSection onNavigate={navigateTo} /><AboutSection onContactClick={() => navigateTo("contact")} /><ExplorationsGallery /><SelectedWorks /><ContactFooter /></SnapScrollShell><div className="floating-socials" aria-label="Social links"><Instagram size={18} aria-hidden="true" /><Twitter size={18} aria-hidden="true" /><Globe size={18} aria-hidden="true" /></div></>;
}

export default App;
