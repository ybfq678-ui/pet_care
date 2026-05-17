import { memo, useCallback, useEffect, useMemo, useRef } from "react";

const DEFAULT_INNER_GRADIENT = "linear-gradient(145deg,#60496e8c 0%,#71C4FF44 100%)";

const clamp = (value, min = 0, max = 100) => Math.min(Math.max(value, min), max);
const round = (value, precision = 3) => Number.parseFloat(value.toFixed(precision));
const adjust = (value, fromMin, fromMax, toMin, toMax) =>
  round(toMin + ((toMax - toMin) * (value - fromMin)) / (fromMax - fromMin));

function ProfileCardComponent({
  avatarUrl,
  miniAvatarUrl,
  name = "YAO",
  title = "UI Designer Expert",
  handle = "yao_design",
  status = "Available",
  contactText = "Contact",
  showUserInfo = true,
  enableTilt = true,
  className = "",
  innerGradient = DEFAULT_INNER_GRADIENT,
  behindGlowEnabled = true,
  behindGlowColor = "rgba(125, 190, 255, 0.67)",
  behindGlowSize = "50%",
  onContactClick,
}) {
  const wrapRef = useRef(null);
  const shellRef = useRef(null);

  const setCardVars = useCallback((x, y) => {
    const wrap = wrapRef.current;
    const shell = shellRef.current;
    if (!wrap || !shell) return;

    const width = shell.clientWidth || 1;
    const height = shell.clientHeight || 1;
    const percentX = clamp((100 / width) * x);
    const percentY = clamp((100 / height) * y);
    const centerX = percentX - 50;
    const centerY = percentY - 50;

    wrap.style.setProperty("--pointer-x", `${percentX}%`);
    wrap.style.setProperty("--pointer-y", `${percentY}%`);
    wrap.style.setProperty("--background-x", `${adjust(percentX, 0, 100, 35, 65)}%`);
    wrap.style.setProperty("--background-y", `${adjust(percentY, 0, 100, 35, 65)}%`);
    wrap.style.setProperty("--pointer-from-center", `${clamp(Math.hypot(percentY - 50, percentX - 50) / 50, 0, 1)}`);
    wrap.style.setProperty("--rotate-x", `${round(-(centerX / 5))}deg`);
    wrap.style.setProperty("--rotate-y", `${round(centerY / 4)}deg`);
  }, []);

  useEffect(() => {
    const shell = shellRef.current;
    if (!shell || !enableTilt) return undefined;

    const center = () => setCardVars(shell.clientWidth / 2, shell.clientHeight / 2);
    const handleMove = (event) => {
      const rect = shell.getBoundingClientRect();
      setCardVars(event.clientX - rect.left, event.clientY - rect.top);
    };
    const handleEnter = (event) => {
      shell.classList.add("active");
      handleMove(event);
    };
    const handleLeave = () => {
      center();
      shell.classList.remove("active");
    };

    center();
    shell.addEventListener("pointerenter", handleEnter);
    shell.addEventListener("pointermove", handleMove);
    shell.addEventListener("pointerleave", handleLeave);

    return () => {
      shell.removeEventListener("pointerenter", handleEnter);
      shell.removeEventListener("pointermove", handleMove);
      shell.removeEventListener("pointerleave", handleLeave);
    };
  }, [enableTilt, setCardVars]);

  const cardStyle = useMemo(
    () => ({
      "--inner-gradient": innerGradient,
      "--behind-glow-color": behindGlowColor,
      "--behind-glow-size": behindGlowSize,
    }),
    [behindGlowColor, behindGlowSize, innerGradient],
  );

  return (
    <div ref={wrapRef} className={`pc-card-wrapper ${className}`.trim()} style={cardStyle}>
      {behindGlowEnabled && <div className="pc-behind" aria-hidden="true" />}
      <div ref={shellRef} className="pc-card-shell">
        <section className="pc-card" aria-label={`${name} profile card`}>
          <div className="pc-inside">
            <div className="pc-shine" aria-hidden="true" />
            <div className="pc-glare" aria-hidden="true" />
            <div className="pc-content pc-avatar-content">
              <img className="avatar" src={avatarUrl} alt={`${name} avatar`} loading="lazy" />
              {showUserInfo && (
                <div className="pc-user-info">
                  <div className="pc-user-details">
                    <div className="pc-mini-avatar">
                      <img src={miniAvatarUrl || avatarUrl} alt="" loading="lazy" />
                    </div>
                    <div className="pc-user-text">
                      <div className="pc-handle">@{handle}</div>
                      <div className="pc-status">{status}</div>
                    </div>
                  </div>
                  <button className="pc-contact-btn" onClick={onContactClick} type="button" aria-label={`Contact ${name}`}>
                    {contactText}
                  </button>
                </div>
              )}
            </div>
            <div className="pc-content">
              <div className="pc-details">
                <h3>{name}</h3>
                <p>{title}</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

const ProfileCard = memo(ProfileCardComponent);

export default ProfileCard;
