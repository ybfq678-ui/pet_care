import CircularGallery from "./components/CircularGallery.jsx";
import BorderGlow from "./components/BorderGlow.jsx";
import MasonryGallery from "./components/MasonryGallery.jsx";
import PlaceholderMedia from "./components/PlaceholderMedia.jsx";
import ProfileCard from "./components/ProfileCard.jsx";
import ProjectCard from "./components/ProjectCard.jsx";
import SectionTitle from "./components/SectionTitle.jsx";
import { contact, featuredSlides, galleryItems, projects } from "./data/portfolio.js";

function App() {
  const scrollToAbout = () => {
    document.getElementById("about")?.scrollIntoView({ behavior: "smooth" });
  };
  const scrollToContact = () => {
    document.querySelector(".contact-section")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <main className="site-shell">
      <section className="hero-section" aria-label="YAO portfolio hero">
        <video
          className="hero-video"
          src="/assets/video/hero.mp4"
          autoPlay
          muted
          loop
          playsInline
          aria-label="首屏背景视频"
        />
        <div className="hero-fallback" aria-hidden="true" />
        <div className="hero-grid" aria-hidden="true" />
        <div className="hero-content">
          <p className="eyebrow">Personal Portfolio</p>
          <h1>
            YAO
            <span> Design</span>
          </h1>
        </div>
        <button className="scroll-cue" type="button" onClick={scrollToAbout} aria-label="向下滚动到个人介绍">
          <span aria-hidden="true" />
        </button>
      </section>

      <section className="content-section about-section" id="about">
        <div className="section-container about-grid">
          <BorderGlow
            className="about-copy"
            edgeSensitivity={52}
            glowColor="40 80 80"
            backgroundColor="#120F17"
            borderRadius={21}
            glowRadius={54}
            glowIntensity={2}
            coneSpread={30}
            animated
            colors={["#c084fc", "#f472b6", "#38bdf8"]}
          >
            <p className="eyebrow">About</p>
            <h2>YAO</h2>
            <p>
              我是小姚设计，拥有3年设计经验，现趣社设计ui设计师专家。
              曾服务于：多家头部互联网公司。曾担任S级项目-21天运动打卡挑战玩法的设计运营活动玩法，以及完成了ui项目伴游app的体验改版升级。
              负责了ui项目飞迹旅游app的体验升级，勇记打边炉品牌升级等项目。
            </p>
          </BorderGlow>
          <ProfileCard
            className="portrait-media"
            avatarUrl="/assets/images/yao-portrait.jpg"
            name="YAO"
            title="UI Designer Expert"
            handle="yao_design"
            status="Available"
            contactText="Contact"
            showUserInfo
            enableTilt
            behindGlowEnabled
            behindGlowColor="rgba(125, 190, 255, 0.67)"
            innerGradient="linear-gradient(145deg,#60496e8c 0%,#71C4FF44 100%)"
            onContactClick={scrollToContact}
          />
        </div>
      </section>

      <section className="content-section featured-section">
        <div className="section-container">
          <SectionTitle eyebrow="Featured" title="项目概览" />
          <CircularGallery items={featuredSlides} bend={2} borderRadius={0.14} scrollSpeed={2.6} scrollEase={0.05} />
        </div>
      </section>

      <section className="content-section projects-section">
        <div className="section-container">
          <SectionTitle eyebrow="Projects" title="作品集项目入口" description="三个具体项目卡片已预留，后续可接入详情页或交互跳转。" />
          <div className="projects-grid">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        </div>
      </section>

      <section className="content-section gallery-section">
        <div className="section-container">
          <SectionTitle eyebrow="Gallery" title="其余作品" description="瀑布流展示框架，支持点击放大、缩放查看与全屏遮罩预览。" />
          <MasonryGallery items={galleryItems} />
        </div>
      </section>

      <section className="content-section contact-section">
        <div className="section-container">
          <SectionTitle eyebrow="Contact" title="联系方式与合作" description="手机号、邮箱与微信二维码展示区域已预留。" />
          <div className="contact-grid">
            <article className="contact-card">
              <p className="project-label">Phone</p>
              <h3>{contact.phone}</h3>
            </article>
            <article className="contact-card">
              <p className="project-label">Email</p>
              <h3>{contact.email}</h3>
            </article>
            <article className="contact-card qrcode-card">
              <p className="project-label">Wechat</p>
              <PlaceholderMedia label="微信二维码" ratio="1 / 1" src={contact.qrcode} alt="微信二维码" />
            </article>
          </div>
        </div>
      </section>
    </main>
  );
}

export default App;
