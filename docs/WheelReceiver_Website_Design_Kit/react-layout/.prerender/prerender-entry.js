import React, { useState, useRef } from "react";
import { renderToString } from "react-dom/server";
function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const trigger = useRef(null);
  function closeMenu() {
    setMenuOpen(false);
  }
  function onKeyDown(event) {
    if (event.key === "Escape" && menuOpen) {
      closeMenu();
      trigger.current?.focus();
    }
  }
  return /* @__PURE__ */ React.createElement("header", { className: "site-header", onKeyDown }, /* @__PURE__ */ React.createElement("div", { className: "container header-inner" }, /* @__PURE__ */ React.createElement("a", { className: "brand", href: "#main-content", "aria-label": "WheelReceiver — về đầu trang" }, /* @__PURE__ */ React.createElement("svg", { className: "brand-icon", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "square" }, /* @__PURE__ */ React.createElement("circle", { cx: "12", cy: "12", r: "9", stroke: "currentColor" }), /* @__PURE__ */ React.createElement("circle", { cx: "12", cy: "12", r: "3", stroke: "#00f59b", strokeWidth: "2.5" }), /* @__PURE__ */ React.createElement("path", { d: "M12 3v3M12 18v3M3 12h3M18 12h3", stroke: "currentColor" }), /* @__PURE__ */ React.createElement("path", { d: "M12 3v3", stroke: "#00f59b", strokeWidth: "3" })), /* @__PURE__ */ React.createElement("span", { className: "brand-name" }, "WHEEL", /* @__PURE__ */ React.createElement("span", { className: "accent-text" }, "RECEIVER"))), /* @__PURE__ */ React.createElement(
    "button",
    {
      ref: trigger,
      className: "menu-toggle",
      type: "button",
      "aria-expanded": menuOpen,
      "aria-controls": "site-nav",
      onClick: () => setMenuOpen(!menuOpen)
    },
    menuOpen ? "ĐÓNG" : "MENU",
    " ",
    /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true" }, menuOpen ? "✕" : "☰")
  ), /* @__PURE__ */ React.createElement("nav", { id: "site-nav", className: `site-nav${menuOpen ? " is-open" : ""}`, "aria-label": "Điều hướng chính" }, /* @__PURE__ */ React.createElement("a", { href: "#setup", onClick: closeMenu }, "CÁCH KẾT NỐI"), /* @__PURE__ */ React.createElement("a", { href: "#features", onClick: closeMenu }, "TÍNH NĂNG"), /* @__PURE__ */ React.createElement("a", { href: "#game-guides", onClick: closeMenu }, "TỐI ƯU GAME"), /* @__PURE__ */ React.createElement("a", { href: "#faq", onClick: closeMenu }, "HỎI ĐÁP")), /* @__PURE__ */ React.createElement("div", { className: "header-actions" }, /* @__PURE__ */ React.createElement("span", { className: "protocol-badge" }, "V1 · 8-BYTE"), /* @__PURE__ */ React.createElement(
    "a",
    {
      href: "https://github.com/luuhuy03052005-dotcom/WheelReceiver",
      target: "_blank",
      rel: "noopener noreferrer",
      className: "nav-link-secondary",
      title: "Xem mã nguồn trên GitHub"
    },
    "GITHUB"
  ), /* @__PURE__ */ React.createElement("a", { href: "#download", className: "btn-header-cta" }, "TẢI VỀ"))));
}
function Hero({ product: product2 }) {
  const [connectionMode, setConnectionMode] = useState("usb");
  const [steerAngle, setSteerAngle] = useState(0);
  const [gear, setGear] = useState("N");
  const [throttle, setThrottle] = useState(0);
  const [brake, setBrake] = useState(0);
  const [clutch, setClutch] = useState(0);
  const [speed, setSpeed] = useState(142);
  const [rpmPercent, setRpmPercent] = useState(45);
  const [packetPulse, setPacketPulse] = useState(false);
  function triggerPulse() {
    setPacketPulse(true);
    setTimeout(() => setPacketPulse(false), 300);
  }
  function resetNeutral() {
    setSteerAngle(0);
    setGear("N");
    setThrottle(0);
    setBrake(0);
    setClutch(0);
    setRpmPercent(20);
    setSpeed(120);
    triggerPulse();
  }
  function simulateSteer(deg) {
    setSteerAngle(deg);
    triggerPulse();
  }
  function simulatePedal(type) {
    triggerPulse();
    if (type === "throttle") {
      setThrottle(100);
      setBrake(0);
      setRpmPercent(92);
      setSpeed((s) => Math.min(265, s + 48));
      setTimeout(() => {
        setThrottle(0);
        setRpmPercent(45);
        setSpeed(142);
        triggerPulse();
      }, 900);
    } else if (type === "brake") {
      setBrake(100);
      setThrottle(0);
      setRpmPercent(25);
      setSpeed((s) => Math.max(45, s - 60));
      setTimeout(() => {
        setBrake(0);
        setRpmPercent(45);
        setSpeed(142);
        triggerPulse();
      }, 900);
    } else if (type === "clutch") {
      setClutch(100);
      setTimeout(() => {
        setClutch(0);
        triggerPulse();
      }, 700);
    }
  }
  function simulateGear(g) {
    setGear(g);
    triggerPulse();
    if (g === "1") {
      setSpeed(65);
      setRpmPercent(60);
    } else if (g === "2") {
      setSpeed(115);
      setRpmPercent(65);
    } else if (g === "R") {
      setSpeed(28);
      setRpmPercent(40);
    }
  }
  const latency = connectionMode === "usb" ? "< 1.2 ms" : "< 3.6 ms";
  const cableLabel = connectionMode === "usb" ? "⚡ CÁP USB TETHERING" : "📶 WI-FI 5GHZ NỘI BỘ";
  return /* @__PURE__ */ React.createElement("section", { className: "hero-section", "aria-labelledby": "hero-title" }, /* @__PURE__ */ React.createElement("div", { className: "container hero-grid" }, /* @__PURE__ */ React.createElement("div", { className: "hero-content" }, /* @__PURE__ */ React.createElement("div", { className: "hero-tag-badge" }, /* @__PURE__ */ React.createElement("span", { className: "tag-dot", "aria-hidden": "true" }), /* @__PURE__ */ React.createElement("span", null, "Sim Racing · iOS, Android & Windows")), /* @__PURE__ */ React.createElement("h1", { id: "hero-title", className: "hero-heading" }, "BIẾN ĐIỆN THOẠI", /* @__PURE__ */ React.createElement("br", null), "THÀNH VÔ LĂNG &", /* @__PURE__ */ React.createElement("br", null), /* @__PURE__ */ React.createElement("span", { className: "accent-mint" }, "BUỒNG LÁI MÔ PHỎNG")), /* @__PURE__ */ React.createElement("p", { className: "hero-desc" }, "Lái xe bằng màn hình cảm ứng: Vô lăng xoay 360°–1080°, Cần số sàn H 6 cấp và 3 bàn đạp Côn / Phanh / Ga analog. Ghép nối với PC Windows qua cáp USB hoặc Wi-Fi độ trễ dưới 2ms. Hoàn toàn miễn phí."), /* @__PURE__ */ React.createElement("div", { className: "hero-cta-group" }, /* @__PURE__ */ React.createElement("a", { className: "btn-primary-mint", href: "#download" }, /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 20 20", fill: "currentColor", className: "btn-icon", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("path", { d: "M2 3.5A1.5 1.5 0 013.5 2h4A1.5 1.5 0 019 3.5v4A1.5 1.5 0 017.5 9h-4A1.5 1.5 0 012 7.5v-4zM11 3.5A1.5 1.5 0 0112.5 2h4A1.5 1.5 0 0118 3.5v4A1.5 1.5 0 0116.5 9h-4A1.5 1.5 0 0111 7.5v-4zM2 12.5A1.5 1.5 0 013.5 11h4A1.5 1.5 0 019 12.5v4A1.5 1.5 0 017.5 18h-4A1.5 1.5 0 012 16.5v-4zM11 12.5a1.5 1.5 0 011.5-1.5h4a1.5 1.5 0 011.5 1.5v4a1.5 1.5 0 01-1.5 1.5h-4a1.5 1.5 0 01-1.5-1.5v-4z" })), /* @__PURE__ */ React.createElement("span", null, "TẢI CHO WINDOWS")), /* @__PURE__ */ React.createElement("a", { className: "btn-secondary-dark", href: "#setup" }, /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 20 20", fill: "currentColor", className: "btn-icon", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("path", { d: "M7 2a2 2 0 00-2 2v12a2 2 0 002 2h6a2 2 0 002-2V4a2 2 0 00-2-2H7zm3 14a1 1 0 100-2 1 1 0 000 2z" })), /* @__PURE__ */ React.createElement("span", null, "MỞ CONTROLLER TRÊN WEB"))), /* @__PURE__ */ React.createElement("div", { className: "hero-trust-row" }, /* @__PURE__ */ React.createElement("span", { className: "trust-item" }, /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 16 16", fill: "currentColor", className: "check-icon", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("path", { d: "M13.78 4.22a.75.75 0 010 1.06l-7.25 7.25a.75.75 0 01-1.06 0L2.22 9.28a.75.75 0 011.06-1.06L6 10.94l6.72-6.72a.75.75 0 011.06 0z" })), "Không cần mua vô lăng đắt tiền"), /* @__PURE__ */ React.createElement("span", { className: "trust-item" }, /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 16 16", fill: "currentColor", className: "check-icon", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("path", { d: "M13.78 4.22a.75.75 0 010 1.06l-7.25 7.25a.75.75 0 01-1.06 0L2.22 9.28a.75.75 0 011.06-1.06L6 10.94l6.72-6.72a.75.75 0 011.06 0z" })), "Không quảng cáo"), /* @__PURE__ */ React.createElement("span", { className: "trust-item" }, /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 16 16", fill: "currentColor", className: "check-icon", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("path", { d: "M13.78 4.22a.75.75 0 010 1.06l-7.25 7.25a.75.75 0 01-1.06 0L2.22 9.28a.75.75 0 011.06-1.06L6 10.94l6.72-6.72a.75.75 0 011.06 0z" })), "Mã nguồn mở 100%")), /* @__PURE__ */ React.createElement("div", { className: "hero-community-link" }, /* @__PURE__ */ React.createElement(
    "a",
    {
      href: "https://github.com/luuhuy03052005-dotcom/WheelReceiver",
      target: "_blank",
      rel: "noopener noreferrer",
      className: "github-pill-link"
    },
    /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", fill: "currentColor", className: "gh-icon", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("path", { fillRule: "evenodd", clipRule: "evenodd", d: "M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" })),
    /* @__PURE__ */ React.createElement("span", null, "Khám phá mã nguồn & đóng góp trên GitHub"),
    /* @__PURE__ */ React.createElement("span", { className: "arrow-right", "aria-hidden": "true" }, "→")
  ))), /* @__PURE__ */ React.createElement("div", { className: "hero-simulator-wrap" }, /* @__PURE__ */ React.createElement("div", { className: "battle-station-rig" }, /* @__PURE__ */ React.createElement("div", { className: "rig-top-bar" }, /* @__PURE__ */ React.createElement("div", { className: "terminal-dots" }, /* @__PURE__ */ React.createElement("span", { className: "dot dot-red" }), /* @__PURE__ */ React.createElement("span", { className: "dot dot-yellow" }), /* @__PURE__ */ React.createElement("span", { className: "dot dot-green" })), /* @__PURE__ */ React.createElement("span", { className: "rig-title" }, "BATTLESTATION RIG // SIMULATION MODEL"), /* @__PURE__ */ React.createElement("div", { className: "rig-mode-switch" }, /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      className: `rig-mode-btn ${connectionMode === "usb" ? "is-active-usb" : ""}`,
      onClick: () => {
        setConnectionMode("usb");
        triggerPulse();
      }
    },
    "⚡ USB TETHERING"
  ), /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      className: `rig-mode-btn ${connectionMode === "wifi" ? "is-active-wifi" : ""}`,
      onClick: () => {
        setConnectionMode("wifi");
        triggerPulse();
      }
    },
    "📶 WI-FI 5GHZ"
  ))), /* @__PURE__ */ React.createElement("div", { className: "rig-stage-viewport" }, /* @__PURE__ */ React.createElement("div", { className: "rig-monitor-frame" }, /* @__PURE__ */ React.createElement("div", { className: "monitor-ambient-glow", "aria-hidden": "true" }), /* @__PURE__ */ React.createElement("div", { className: "monitor-curved-bezel" }, /* @__PURE__ */ React.createElement("div", { className: "monitor-display-content" }, /* @__PURE__ */ React.createElement("div", { className: "ingame-track-scene" }, /* @__PURE__ */ React.createElement("div", { className: "track-sky" }), /* @__PURE__ */ React.createElement("div", { className: "track-road" }), /* @__PURE__ */ React.createElement("div", { className: "track-kerb-left" }), /* @__PURE__ */ React.createElement("div", { className: "track-kerb-right" }), /* @__PURE__ */ React.createElement("div", { className: "cockpit-dash-overlay" }, /* @__PURE__ */ React.createElement(
    "img",
    {
      src: "./wheel.png",
      alt: "Vô lăng buồng lái trên màn hình PC",
      className: "ingame-cockpit-wheel",
      style: { transform: `rotate(${steerAngle}deg)` },
      width: "160",
      height: "160"
    }
  ))), /* @__PURE__ */ React.createElement("div", { className: "ingame-hud-top" }, /* @__PURE__ */ React.createElement("div", { className: "hud-badge-game" }, "CIRCUIT DE LA SARTHE · ASSETTO CORSA"), /* @__PURE__ */ React.createElement("div", { className: "hud-latency-pill" }, cableLabel, " · ", latency)), /* @__PURE__ */ React.createElement("div", { className: "ingame-cluster-overlay" }, /* @__PURE__ */ React.createElement("div", { className: "cluster-stat" }, /* @__PURE__ */ React.createElement("span", { className: "stat-label" }, "TỐC ĐỘ"), /* @__PURE__ */ React.createElement("span", { className: "stat-val stat-speed" }, speed, " ", /* @__PURE__ */ React.createElement("small", null, "KM/H"))), /* @__PURE__ */ React.createElement("div", { className: "cluster-gear-box" }, /* @__PURE__ */ React.createElement("span", { className: "gear-digit" }, gear), /* @__PURE__ */ React.createElement("span", { className: "gear-sub" }, "GEAR")), /* @__PURE__ */ React.createElement("div", { className: "cluster-rpm-col" }, /* @__PURE__ */ React.createElement("div", { className: "rpm-bar-wrap" }, /* @__PURE__ */ React.createElement("div", { className: "rpm-bar-fill", style: { width: `${rpmPercent}%` } })), /* @__PURE__ */ React.createElement("div", { className: "rpm-label-row" }, /* @__PURE__ */ React.createElement("span", null, "0"), /* @__PURE__ */ React.createElement("span", null, "RPM x1000"), /* @__PURE__ */ React.createElement("span", { className: "rpm-redline" }, "8500")))))), /* @__PURE__ */ React.createElement("div", { className: "monitor-stand", "aria-hidden": "true" })), /* @__PURE__ */ React.createElement("div", { className: "rig-transmission-bridge" }, /* @__PURE__ */ React.createElement("div", { className: "bridge-wire-line" }, /* @__PURE__ */ React.createElement("div", { className: `wire-pulse-particle ${packetPulse ? "pulse-active" : ""}`, "aria-hidden": "true" })), /* @__PURE__ */ React.createElement("div", { className: "bridge-info-tag" }, /* @__PURE__ */ React.createElement("span", null, "DỮ LIỆU NHỊ PHÂN 8-BYTE ĐỒNG BỘ THỜI GIAN THỰC"))), /* @__PURE__ */ React.createElement("div", { className: "rig-phone-controller-frame" }, /* @__PURE__ */ React.createElement("div", { className: "phone-chassis" }, /* @__PURE__ */ React.createElement("div", { className: "phone-screen-display" }, /* @__PURE__ */ React.createElement("div", { className: "phone-ui-header" }, /* @__PURE__ */ React.createElement("span", { className: "phone-app-name" }, "WHEELRECEIVER CONTROLLER"), /* @__PURE__ */ React.createElement("span", { className: "phone-pin-badge" }, "PIN: 839201 · 100HZ")), /* @__PURE__ */ React.createElement("div", { className: "phone-ui-body" }, /* @__PURE__ */ React.createElement("div", { className: "phone-wheel-section" }, /* @__PURE__ */ React.createElement(
    "img",
    {
      src: "./wheel.png",
      alt: "Vô lăng ảo trên điện thoại",
      className: "phone-touch-wheel",
      style: { transform: `rotate(${steerAngle}deg)` },
      width: "96",
      height: "96"
    }
  ), /* @__PURE__ */ React.createElement("div", { className: "phone-angle-badge" }, steerAngle >= 0 ? `+${steerAngle.toFixed(1)}°` : `${steerAngle.toFixed(1)}°`)), /* @__PURE__ */ React.createElement("div", { className: "phone-shifter-section" }, /* @__PURE__ */ React.createElement("span", { className: "shifter-title" }, "CẦN SỐ H"), /* @__PURE__ */ React.createElement("div", { className: "shifter-h-grid" }, /* @__PURE__ */ React.createElement("span", { className: `shifter-slot ${gear === "1" ? "is-active" : ""}` }, "1"), /* @__PURE__ */ React.createElement("span", { className: `shifter-slot ${gear === "2" ? "is-active" : ""}` }, "2"), /* @__PURE__ */ React.createElement("span", { className: `shifter-slot ${gear === "R" ? "is-active" : ""}` }, "R"), /* @__PURE__ */ React.createElement("span", { className: `shifter-slot ${gear === "N" ? "is-active" : ""}` }, "N"))), /* @__PURE__ */ React.createElement("div", { className: "phone-pedals-section" }, /* @__PURE__ */ React.createElement("div", { className: "phone-pedal-bar" }, /* @__PURE__ */ React.createElement("span", { className: "p-name" }, "CÔN"), /* @__PURE__ */ React.createElement("div", { className: "p-track" }, /* @__PURE__ */ React.createElement("div", { className: "p-fill fill-clutch", style: { height: `${clutch}%` } })), /* @__PURE__ */ React.createElement("span", { className: "p-pct" }, clutch, "%")), /* @__PURE__ */ React.createElement("div", { className: "phone-pedal-bar" }, /* @__PURE__ */ React.createElement("span", { className: "p-name" }, "PHANH"), /* @__PURE__ */ React.createElement("div", { className: "p-track" }, /* @__PURE__ */ React.createElement("div", { className: "p-fill fill-brake", style: { height: `${brake}%` } })), /* @__PURE__ */ React.createElement("span", { className: "p-pct" }, brake, "%")), /* @__PURE__ */ React.createElement("div", { className: "phone-pedal-bar" }, /* @__PURE__ */ React.createElement("span", { className: "p-name" }, "GA"), /* @__PURE__ */ React.createElement("div", { className: "p-track" }, /* @__PURE__ */ React.createElement("div", { className: "p-fill fill-throttle", style: { height: `${throttle}%` } })), /* @__PURE__ */ React.createElement("span", { className: "p-pct" }, throttle, "%")))))))), /* @__PURE__ */ React.createElement("div", { className: "rig-controls-bench" }, /* @__PURE__ */ React.createElement("div", { className: "bench-keycaps-row" }, /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      className: `keycap-btn ${steerAngle === -90 ? "is-active" : ""}`,
      onClick: () => simulateSteer(-90),
      title: "Xoay vô lăng trái 90 độ"
    },
    "◄ 90° TRÁI"
  ), /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      className: `keycap-btn keycap-center ${steerAngle === 0 ? "is-active" : ""}`,
      onClick: resetNeutral,
      title: "Cân tâm vô lăng 0 độ"
    },
    "⦿ 0° CÂN TÂM"
  ), /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      className: `keycap-btn ${steerAngle === 90 ? "is-active" : ""}`,
      onClick: () => simulateSteer(90),
      title: "Xoay vô lăng phải 90 độ"
    },
    "90° PHẢI ►"
  ), /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      className: `keycap-btn ${throttle > 0 ? "is-active-throttle" : ""}`,
      onClick: () => simulatePedal("throttle")
    },
    "ĐẠP GA"
  ), /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      className: `keycap-btn ${brake > 0 ? "is-active-brake" : ""}`,
      onClick: () => simulatePedal("brake")
    },
    "ĐẠP PHANH"
  ), /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      className: `keycap-btn ${clutch > 0 ? "is-active-clutch" : ""}`,
      onClick: () => simulatePedal("clutch")
    },
    "ĐẠP CÔN"
  ), /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      className: `keycap-btn keycap-gear ${gear === "1" ? "is-active" : ""}`,
      onClick: () => simulateGear("1")
    },
    "SỐ 1"
  ), /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      className: `keycap-btn keycap-gear ${gear === "2" ? "is-active" : ""}`,
      onClick: () => simulateGear("2")
    },
    "SỐ 2"
  ), /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      className: `keycap-btn keycap-gear ${gear === "R" ? "is-active" : ""}`,
      onClick: () => simulateGear("R")
    },
    "SỐ R"
  )), /* @__PURE__ */ React.createElement("p", { className: "rig-hint-text" }, "Thử xoay vô lăng hoặc đạp ga trên điện thoại để quan sát xe trong game trên màn hình PC phản hồi đồng bộ tức thì."))))), /* @__PURE__ */ React.createElement("div", { className: "hero-spec-strip" }, /* @__PURE__ */ React.createElement("div", { className: "container spec-strip-grid" }, /* @__PURE__ */ React.createElement("div", { className: "spec-strip-card" }, /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "#00f59b", strokeWidth: "2", className: "strip-icon", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("rect", { x: "5", y: "2", width: "14", height: "20", rx: "2" }), /* @__PURE__ */ React.createElement("line", { x1: "12", y1: "18", x2: "12", y2: "18.01" })), /* @__PURE__ */ React.createElement("div", { className: "strip-text" }, /* @__PURE__ */ React.createElement("strong", null, "MOBILE CONTROLLER"), /* @__PURE__ */ React.createElement("span", null, "Cảm ứng xoay atan2, lò xo 400ms"))), /* @__PURE__ */ React.createElement("div", { className: "spec-strip-card" }, /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "#00c8ff", strokeWidth: "2", className: "strip-icon", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("rect", { x: "2", y: "3", width: "20", height: "14", rx: "2" }), /* @__PURE__ */ React.createElement("line", { x1: "8", y1: "21", x2: "16", y2: "21" }), /* @__PURE__ */ React.createElement("line", { x1: "12", y1: "17", x2: "12", y2: "21" })), /* @__PURE__ */ React.createElement("div", { className: "strip-text" }, /* @__PURE__ */ React.createElement("strong", null, "WINDOWS 10 / 11"), /* @__PURE__ */ React.createElement("span", null, "Chuẩn XInput & vJoy 16-bit"))), /* @__PURE__ */ React.createElement("div", { className: "spec-strip-card" }, /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "#00f59b", strokeWidth: "2", className: "strip-icon", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("polygon", { points: "13 2 3 14 12 14 11 22 21 10 12 10 13 2" })), /* @__PURE__ */ React.createElement("div", { className: "strip-text" }, /* @__PURE__ */ React.createElement("strong", null, "ĐỘ TRỄ DƯỚI 2MS"), /* @__PURE__ */ React.createElement("span", null, "Cáp USB Tethering hoặc Wi-Fi 5GHz"))), /* @__PURE__ */ React.createElement("div", { className: "spec-strip-card" }, /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "#00c8ff", strokeWidth: "2", className: "strip-icon", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("path", { d: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" })), /* @__PURE__ */ React.createElement("div", { className: "strip-text" }, /* @__PURE__ */ React.createElement("strong", null, "WATCHDOG 150MS"), /* @__PURE__ */ React.createElement("span", null, "Tự hồi Neutral an toàn, chống kẹt ga"))))));
}
function Setup() {
  return /* @__PURE__ */ React.createElement("section", { className: "section setup-section", id: "setup", "aria-labelledby": "setup-title" }, /* @__PURE__ */ React.createElement("div", { className: "container" }, /* @__PURE__ */ React.createElement("div", { className: "section-header-block" }, /* @__PURE__ */ React.createElement("p", { className: "section-eyebrow" }, "CÁCH KẾT NỐI"), /* @__PURE__ */ React.createElement("h2", { id: "setup-title", className: "section-main-title" }, "HAI CÁCH KẾT NỐI VỚI MÁY TÍNH"), /* @__PURE__ */ React.createElement("p", { className: "section-sub-desc" }, "Chọn cách phù hợp với phụ kiện và thiết bị bạn đang có.")), /* @__PURE__ */ React.createElement("div", { className: "two-ways-grid" }, /* @__PURE__ */ React.createElement("div", { className: "way-card way-card-recommended" }, /* @__PURE__ */ React.createElement("div", { className: "way-header" }, /* @__PURE__ */ React.createElement("div", { className: "way-icon-box icon-box-usb" }, /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "#00f59b", strokeWidth: "2", strokeLinecap: "square", className: "way-icon", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("path", { d: "M13 2L3 14h9l-1 8 10-12h-9l1-8z" }))), /* @__PURE__ */ React.createElement("div", { className: "way-title-meta" }, /* @__PURE__ */ React.createElement("div", { className: "way-badge-row" }, /* @__PURE__ */ React.createElement("span", { className: "recommended-tag" }, "KHUYÊN DÙNG · ZERO-LAG")), /* @__PURE__ */ React.createElement("h3", null, "CẮM CÁP USB TETHERING"), /* @__PURE__ */ React.createElement("p", null, "Nối điện thoại vào máy tính bằng cáp sạc USB. Không lo gián đoạn mạng, độ trễ dưới 2ms."))), /* @__PURE__ */ React.createElement("div", { className: "schematic-diagram", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("div", { className: "schematic-node" }, /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.8", className: "node-icon" }, /* @__PURE__ */ React.createElement("rect", { x: "5", y: "2", width: "14", height: "20", rx: "1" }), /* @__PURE__ */ React.createElement("line", { x1: "12", y1: "18", x2: "12", y2: "18.01" })), /* @__PURE__ */ React.createElement("span", null, "ĐIỆN THOẠI")), /* @__PURE__ */ React.createElement("div", { className: "schematic-wire wire-cable" }, /* @__PURE__ */ React.createElement("span", { className: "wire-line wire-mint-solid" }), /* @__PURE__ */ React.createElement("span", { className: "wire-plug wire-plug-mint" }, "⚡ CÁP USB"), /* @__PURE__ */ React.createElement("span", { className: "wire-line wire-mint-solid" })), /* @__PURE__ */ React.createElement("div", { className: "schematic-node" }, /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.8", className: "node-icon" }, /* @__PURE__ */ React.createElement("rect", { x: "2", y: "3", width: "20", height: "14", rx: "1" }), /* @__PURE__ */ React.createElement("line", { x1: "8", y1: "21", x2: "16", y2: "21" }), /* @__PURE__ */ React.createElement("line", { x1: "12", y1: "17", x2: "12", y2: "21" })), /* @__PURE__ */ React.createElement("span", null, "PC WINDOWS"))), /* @__PURE__ */ React.createElement("ol", { className: "way-steps-list" }, /* @__PURE__ */ React.createElement("li", { className: "way-step-item" }, /* @__PURE__ */ React.createElement("span", { className: "step-num-box step-mint" }, "1"), /* @__PURE__ */ React.createElement("div", { className: "step-content" }, /* @__PURE__ */ React.createElement("strong", null, "Cài đặt phần mềm"), /* @__PURE__ */ React.createElement("span", null, "Khởi chạy WheelReceiver trên PC Windows và mở Controller trên điện thoại."))), /* @__PURE__ */ React.createElement("li", { className: "way-step-item" }, /* @__PURE__ */ React.createElement("span", { className: "step-num-box step-mint" }, "2"), /* @__PURE__ */ React.createElement("div", { className: "step-content" }, /* @__PURE__ */ React.createElement("strong", null, "Bật USB Tethering"), /* @__PURE__ */ React.createElement("span", null, 'Cắm dây sạc USB vào PC, vào Cài đặt điện thoại bật "Chia sẻ kết nối qua USB".'))), /* @__PURE__ */ React.createElement("li", { className: "way-step-item" }, /* @__PURE__ */ React.createElement("span", { className: "step-num-box step-mint" }, "3"), /* @__PURE__ */ React.createElement("div", { className: "step-content" }, /* @__PURE__ */ React.createElement("strong", null, "Vào trận cầm lái"), /* @__PURE__ */ React.createElement("span", null, "Nhập mã PIN 6 số trên PC. Mở Forza, ETS2 hoặc BeamNG và cảm nhận góc cua tức thì.")))), /* @__PURE__ */ React.createElement("div", { className: "way-footer-tag" }, /* @__PURE__ */ React.createElement("span", { className: "meta-dot dot-mint" }), /* @__PURE__ */ React.createElement("span", null, "Độ trễ < 2ms · Tần số 100Hz/120Hz · Vừa chơi vừa sạc pin liên tục"))), /* @__PURE__ */ React.createElement("div", { className: "way-card way-card-wifi" }, /* @__PURE__ */ React.createElement("div", { className: "way-header" }, /* @__PURE__ */ React.createElement("div", { className: "way-icon-box icon-box-wifi" }, /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "#00c8ff", strokeWidth: "2", strokeLinecap: "square", className: "way-icon", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("path", { d: "M5 12.55a11 11 0 0114.08 0M1.42 9a16 16 0 0121.16 0M8.53 16.11a6 6 0 016.95 0M12 20h.01" }))), /* @__PURE__ */ React.createElement("div", { className: "way-title-meta" }, /* @__PURE__ */ React.createElement("div", { className: "way-badge-row" }, /* @__PURE__ */ React.createElement("span", { className: "convenient-tag" }, "KHÔNG DÂY TIỆN LỢI")), /* @__PURE__ */ React.createElement("h3", null, "KẾT NỐI QUA WI-FI NỘI BỘ"), /* @__PURE__ */ React.createElement("p", null, "Bẻ lái tự do không vướng dây cáp, tận dụng mạng Wi-Fi 5GHz nội bộ tại nhà bạn."))), /* @__PURE__ */ React.createElement("div", { className: "schematic-diagram", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("div", { className: "schematic-node" }, /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.8", className: "node-icon" }, /* @__PURE__ */ React.createElement("rect", { x: "5", y: "2", width: "14", height: "20", rx: "1" }), /* @__PURE__ */ React.createElement("line", { x1: "12", y1: "18", x2: "12", y2: "18.01" })), /* @__PURE__ */ React.createElement("span", null, "ĐIỆN THOẠI")), /* @__PURE__ */ React.createElement("div", { className: "schematic-wire wire-wireless" }, /* @__PURE__ */ React.createElement("span", { className: "wire-line wire-cyan-dashed" }), /* @__PURE__ */ React.createElement("span", { className: "wire-plug wire-plug-cyan" }, "📶 WI-FI 5GHZ"), /* @__PURE__ */ React.createElement("span", { className: "wire-line wire-cyan-dashed" })), /* @__PURE__ */ React.createElement("div", { className: "schematic-node" }, /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.8", className: "node-icon" }, /* @__PURE__ */ React.createElement("rect", { x: "2", y: "3", width: "20", height: "14", rx: "1" }), /* @__PURE__ */ React.createElement("line", { x1: "8", y1: "21", x2: "16", y2: "21" }), /* @__PURE__ */ React.createElement("line", { x1: "12", y1: "17", x2: "12", y2: "21" })), /* @__PURE__ */ React.createElement("span", null, "PC WINDOWS"))), /* @__PURE__ */ React.createElement("ol", { className: "way-steps-list" }, /* @__PURE__ */ React.createElement("li", { className: "way-step-item" }, /* @__PURE__ */ React.createElement("span", { className: "step-num-box step-cyan" }, "1"), /* @__PURE__ */ React.createElement("div", { className: "step-content" }, /* @__PURE__ */ React.createElement("strong", null, "Chung mạng Wi-Fi"), /* @__PURE__ */ React.createElement("span", null, "Kết nối điện thoại và máy tính vào cùng 1 điểm phát Wi-Fi (khuyên dùng băng tần 5GHz)."))), /* @__PURE__ */ React.createElement("li", { className: "way-step-item" }, /* @__PURE__ */ React.createElement("span", { className: "step-num-box step-cyan" }, "2"), /* @__PURE__ */ React.createElement("div", { className: "step-content" }, /* @__PURE__ */ React.createElement("strong", null, "Mở Receiver trên PC"), /* @__PURE__ */ React.createElement("span", null, "Ứng dụng tự động dò IP nội bộ, tạo mã QR và mã PIN 6 số xác thực an toàn."))), /* @__PURE__ */ React.createElement("li", { className: "way-step-item" }, /* @__PURE__ */ React.createElement("span", { className: "step-num-box step-cyan" }, "3"), /* @__PURE__ */ React.createElement("div", { className: "step-content" }, /* @__PURE__ */ React.createElement("strong", null, "Quét QR & Cầm lái"), /* @__PURE__ */ React.createElement("span", null, "Quét mã trên màn hình bằng điện thoại, nhập PIN xác nhận và bắt đầu trải nghiệm.")))), /* @__PURE__ */ React.createElement("div", { className: "way-footer-tag" }, /* @__PURE__ */ React.createElement("span", { className: "meta-dot dot-cyan" }), /* @__PURE__ */ React.createElement("span", null, "Tiện lợi tối đa · Không dây vướng víu · Phù hợp đua xe đường phố & tải nặng ETS2"))))));
}
function Features() {
  const featureList = [
    {
      title: "VÔ LĂNG 360° – 1080°",
      desc: "Tùy chỉnh góc quay lock-to-lock tự do theo từng dòng xe. Lò xo ảo Auto-Center 400ms và nút Cân tâm 1-chạm đưa góc về thẳng 0° tức thì.",
      icon: /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "#00f59b", strokeWidth: "2", strokeLinecap: "square" }, /* @__PURE__ */ React.createElement("circle", { cx: "12", cy: "12", r: "9" }), /* @__PURE__ */ React.createElement("circle", { cx: "12", cy: "12", r: "3", strokeWidth: "2.5" }), /* @__PURE__ */ React.createElement("path", { d: "M12 3v3M12 18v3M3 12h3M18 12h3" }))
    },
    {
      title: "CẦN SỐ SÀN H-PATTERN 6 CẤP",
      desc: "Cần số sàn 6 cấp kèm số lùi R. Hỗ trợ phím gạt tầng RANGE (1-6 ↔ 7-12) và SPLITTER (L ↔ H) chuyên biệt cho xe tải Euro Truck Simulator 2.",
      icon: /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "#00c8ff", strokeWidth: "2", strokeLinecap: "square" }, /* @__PURE__ */ React.createElement("path", { d: "M5 4v16M12 4v16M19 4v16M5 12h14" }), /* @__PURE__ */ React.createElement("circle", { cx: "5", cy: "4", r: "1.5", fill: "#00c8ff" }), /* @__PURE__ */ React.createElement("circle", { cx: "12", cy: "4", r: "1.5", fill: "#00c8ff" }), /* @__PURE__ */ React.createElement("circle", { cx: "19", cy: "4", r: "1.5", fill: "#00c8ff" }))
    },
    {
      title: "3 BÀN ĐẠP ANALOG ĐỘC LẬP",
      desc: "Côn, Phanh và Ga cảm ứng đo hành trình lực đạp từ 0% đến 100%, vạch chia trực quan cho kỹ thuật đề-pa dốc và vù ga về số mượt mà.",
      icon: /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "#00f59b", strokeWidth: "2", strokeLinecap: "square" }, /* @__PURE__ */ React.createElement("rect", { x: "3", y: "4", width: "4", height: "16" }), /* @__PURE__ */ React.createElement("rect", { x: "10", y: "7", width: "4", height: "13" }), /* @__PURE__ */ React.createElement("rect", { x: "17", y: "2", width: "4", height: "18" }))
    },
    {
      title: "ĐẦU RA KÉP XINPUT & VJOY",
      desc: "Cắm là chạy: Tự động nhận diện như tay cầm Xbox 360 cho Forza và F1, hoặc mở khóa tới 70 nút & trục phụ qua driver vJoy cho game mô phỏng.",
      icon: /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "#00c8ff", strokeWidth: "2", strokeLinecap: "square" }, /* @__PURE__ */ React.createElement("rect", { x: "2", y: "6", width: "20", height: "12", rx: "1" }), /* @__PURE__ */ React.createElement("path", { d: "M6 12h4M8 10v4M15 11h.01M17 13h.01" }))
    },
    {
      title: "BỘ CHỈNH BỐ CỤC TỰ DO",
      desc: "Trình biên tập giao diện kéo thả trực tiếp trên màn hình: Tự do phóng to thu nhỏ, thay đổi độ mờ và di chuyển vị trí phím bấm theo kích cỡ bàn tay.",
      icon: /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "#00f59b", strokeWidth: "2", strokeLinecap: "square" }, /* @__PURE__ */ React.createElement("path", { d: "M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z" }), /* @__PURE__ */ React.createElement("path", { d: "M10 7h4M7 10v4M17 10v4M10 17h4", strokeDasharray: "2 2" }))
    },
    {
      title: "WATCHDOG AN TOÀN 150MS",
      desc: "Cơ chế giám sát độc lập hai đầu (Node.js & C# Bridge): Tự động ngắt ga và đưa trục lái về Neutral trong 150ms nếu mất kết nối, chống kẹt ga văng xe.",
      icon: /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "#00c8ff", strokeWidth: "2", strokeLinecap: "square" }, /* @__PURE__ */ React.createElement("path", { d: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" }), /* @__PURE__ */ React.createElement("path", { d: "M9 12l2 2 4-4" }))
    }
  ];
  return /* @__PURE__ */ React.createElement("section", { className: "section features-section", id: "features", "aria-labelledby": "features-title" }, /* @__PURE__ */ React.createElement("div", { className: "container" }, /* @__PURE__ */ React.createElement("div", { className: "section-header-block" }, /* @__PURE__ */ React.createElement("p", { className: "section-eyebrow" }, "TÍNH NĂNG"), /* @__PURE__ */ React.createElement("h2", { id: "features-title", className: "section-main-title" }, "MỌI THỨ CHO BUỒNG LÁI MÔ PHỎNG"), /* @__PURE__ */ React.createElement("p", { className: "section-sub-desc" }, "Đầy đủ tính năng chuyên nghiệp, sẵn sàng trong phiên bản mã nguồn mở miễn phí.")), /* @__PURE__ */ React.createElement("div", { className: "features-technical-grid" }, featureList.map((f) => /* @__PURE__ */ React.createElement("article", { className: "tech-feature-card", key: f.title }, /* @__PURE__ */ React.createElement("div", { className: "tech-card-icon-wrap" }, f.icon), /* @__PURE__ */ React.createElement("h3", { className: "tech-card-title" }, f.title), /* @__PURE__ */ React.createElement("p", { className: "tech-card-desc" }, f.desc)))), /* @__PURE__ */ React.createElement("div", { className: "safety-architecture-card" }, /* @__PURE__ */ React.createElement("div", { className: "safety-card-grid" }, /* @__PURE__ */ React.createElement("div", { className: "arch-col-left" }, /* @__PURE__ */ React.createElement("span", { className: "safety-eyebrow" }, "KIẾN TRÚC THỜI GIAN THỰC"), /* @__PURE__ */ React.createElement("h3", { className: "safety-heading" }, "GÓI TIN NHỊ PHÂN 8-BYTE. AN TOÀN TUYỆT ĐỐI."), /* @__PURE__ */ React.createElement("p", { className: "safety-desc" }, "WheelReceiver không đóng gói JSON cồng kềnh và không định tuyến qua cloud. Mỗi khung điều khiển chỉ vỏn vẹn 8 byte nhị phân Little-Endian (Protocol v1 ", /* @__PURE__ */ React.createElement("code", null, "0x11"), "), cập nhật trực tiếp theo nguyên lý latest-state-wins, triệt tiêu độ trễ ảo."), /* @__PURE__ */ React.createElement("div", { className: "invariant-badges-wrap" }, /* @__PURE__ */ React.createElement("div", { className: "invariant-badge" }, /* @__PURE__ */ React.createElement("span", { className: "invariant-code" }, "BR-SAFE-01"), /* @__PURE__ */ React.createElement("span", null, "150ms tự động hồi Neutral khi gián đoạn sóng")), /* @__PURE__ */ React.createElement("div", { className: "invariant-badge" }, /* @__PURE__ */ React.createElement("span", { className: "invariant-code" }, "BR-SAFE-03"), /* @__PURE__ */ React.createElement("span", null, "Watchdog độc lập hai lớp: Node runtime + C# Bridge")), /* @__PURE__ */ React.createElement("div", { className: "invariant-badge" }, /* @__PURE__ */ React.createElement("span", { className: "invariant-code" }, "BR-CON-01"), /* @__PURE__ */ React.createElement("span", null, "Chỉ chấp nhận duy nhất 1 phiên điều khiển hoạt động")), /* @__PURE__ */ React.createElement("div", { className: "invariant-badge" }, /* @__PURE__ */ React.createElement("span", { className: "invariant-code" }, "BR-SEC-01"), /* @__PURE__ */ React.createElement("span", null, "Ghép đôi bắt buộc bằng mã PIN 6 số, chống xâm nhập")))), /* @__PURE__ */ React.createElement("div", { className: "arch-col-right" }, /* @__PURE__ */ React.createElement("span", { className: "safety-eyebrow" }, "CAM KẾT KỸ THUẬT SIM-RACING"), /* @__PURE__ */ React.createElement("h3", { className: "safety-heading" }, "MÔ PHỎNG VẬT LÝ TRUNG THỰC"), /* @__PURE__ */ React.createElement("ul", { className: "safety-commitments-list" }, /* @__PURE__ */ React.createElement("li", null, /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 16 16", fill: "currentColor", className: "safety-check-icon", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("path", { d: "M13.78 4.22a.75.75 0 010 1.06l-7.25 7.25a.75.75 0 01-1.06 0L2.22 9.28a.75.75 0 011.06-1.06L6 10.94l6.72-6.72a.75.75 0 011.06 0z" })), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("strong", null, "100% Cục bộ trong mạng LAN & USB Tethering"), /* @__PURE__ */ React.createElement("p", null, "Không gửi dữ liệu ra ngoài Internet, không phụ thuộc máy chủ trung gian."))), /* @__PURE__ */ React.createElement("li", null, /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 16 16", fill: "currentColor", className: "safety-check-icon", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("path", { d: "M13.78 4.22a.75.75 0 010 1.06l-7.25 7.25a.75.75 0 01-1.06 0L2.22 9.28a.75.75 0 011.06-1.06L6 10.94l6.72-6.72a.75.75 0 011.06 0z" })), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("strong", null, "Định dạng số nguyên 16-bit chuẩn xác"), /* @__PURE__ */ React.createElement("p", null, "Trục lái kẹp chặt dải [-32768, 32767], bàn đạp [0, 255] không bao giờ nhảy giá trị ảo."))), /* @__PURE__ */ React.createElement("li", null, /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 16 16", fill: "currentColor", className: "safety-check-icon", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("path", { d: "M13.78 4.22a.75.75 0 010 1.06l-7.25 7.25a.75.75 0 01-1.06 0L2.22 9.28a.75.75 0 011.06-1.06L6 10.94l6.72-6.72a.75.75 0 011.06 0z" })), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("strong", null, "Hỗ trợ trọn vẹn H-Pattern & Côn tay"), /* @__PURE__ */ React.createElement("p", null, "Chuyển số chân thực, tự động nhả côn và số khi chuyển về chế độ AT (BR-MODE-03)."))), /* @__PURE__ */ React.createElement("li", null, /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 16 16", fill: "currentColor", className: "safety-check-icon", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("path", { d: "M13.78 4.22a.75.75 0 010 1.06l-7.25 7.25a.75.75 0 01-1.06 0L2.22 9.28a.75.75 0 011.06-1.06L6 10.94l6.72-6.72a.75.75 0 011.06 0z" })), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("strong", null, "Mã nguồn mở minh bạch 100%"), /* @__PURE__ */ React.createElement("p", null, "Không quảng cáo, không mã độc, không thu phí bất kỳ tính năng cốt lõi nào.")))))))));
}
function GameGuides({ guides }) {
  const [activeTab, setActiveTab] = useState(guides[0]?.id || "forza");
  const activeGame = guides.find((g) => g.id === activeTab) || guides[0];
  return /* @__PURE__ */ React.createElement("section", { className: "section game-guides-section", id: "game-guides", "aria-labelledby": "game-guides-title" }, /* @__PURE__ */ React.createElement("div", { className: "container" }, /* @__PURE__ */ React.createElement("div", { className: "section-header-block" }, /* @__PURE__ */ React.createElement("p", { className: "section-eyebrow" }, "TỐI ƯU GAME"), /* @__PURE__ */ React.createElement("h2", { id: "game-guides-title", className: "section-main-title" }, "SETTING MƯỢT MÀ & CHÂN THỰC NHẤT"), /* @__PURE__ */ React.createElement("p", { className: "section-sub-desc" }, "Sự kết hợp chuẩn xác giữa thiết lập phần mềm và menu game để triệt tiêu độ trễ ảo.")), /* @__PURE__ */ React.createElement("div", { className: "game-tabs-nav", role: "tablist", "aria-label": "Danh sách tựa game hỗ trợ" }, guides.map((game) => /* @__PURE__ */ React.createElement(
    "button",
    {
      key: game.id,
      role: "tab",
      "aria-selected": activeTab === game.id,
      className: `game-tab-btn ${activeTab === game.id ? "is-active" : ""}`,
      onClick: () => setActiveTab(game.id)
    },
    /* @__PURE__ */ React.createElement("span", { className: "tab-game-name" }, game.name),
    /* @__PURE__ */ React.createElement("span", { className: "tab-game-badge" }, game.badge)
  ))), activeGame && /* @__PURE__ */ React.createElement("div", { className: "game-guide-card" }, /* @__PURE__ */ React.createElement("div", { className: "game-card-header" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("span", { className: "game-genre-tag" }, activeGame.badge), /* @__PURE__ */ React.createElement("h3", { className: "game-card-title" }, activeGame.name)), /* @__PURE__ */ React.createElement("div", { className: "game-meta-tags" }, /* @__PURE__ */ React.createElement("span", { className: "meta-tag" }, /* @__PURE__ */ React.createElement("strong", null, "BACKEND:"), " ", activeGame.backend), /* @__PURE__ */ React.createElement("span", { className: "meta-tag" }, /* @__PURE__ */ React.createElement("strong", null, "CHẾ ĐỘ:"), " ", activeGame.mode), /* @__PURE__ */ React.createElement("span", { className: "meta-tag meta-tag-accent" }, /* @__PURE__ */ React.createElement("strong", null, "GÓC LÁI ẢO:"), " ", activeGame.steerRange))), /* @__PURE__ */ React.createElement("div", { className: "game-settings-grid" }, /* @__PURE__ */ React.createElement("div", { className: "settings-col" }, /* @__PURE__ */ React.createElement("div", { className: "settings-col-header" }, /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "#00f59b", strokeWidth: "2", strokeLinecap: "square", className: "settings-header-icon", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("circle", { cx: "12", cy: "12", r: "3" }), /* @__PURE__ */ React.createElement("path", { d: "M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z" })), /* @__PURE__ */ React.createElement("h4", null, "1. THIẾT LẬP TRÊN WHEELRECEIVER")), /* @__PURE__ */ React.createElement("ul", { className: "settings-list" }, /* @__PURE__ */ React.createElement("li", null, /* @__PURE__ */ React.createElement("span", { className: "setting-label" }, "Tần số gửi gói (Tick Rate)"), /* @__PURE__ */ React.createElement("span", { className: "setting-value" }, activeGame.appSettings.tickRate)), /* @__PURE__ */ React.createElement("li", null, /* @__PURE__ */ React.createElement("span", { className: "setting-label" }, "Lọc khử rung (Smoothing Filter)"), /* @__PURE__ */ React.createElement("span", { className: "setting-value" }, activeGame.appSettings.smoothing)), /* @__PURE__ */ React.createElement("li", null, /* @__PURE__ */ React.createElement("span", { className: "setting-label" }, "Vùng chết lái (Steering Deadzone)"), /* @__PURE__ */ React.createElement("span", { className: "setting-value" }, activeGame.appSettings.deadzone))), /* @__PURE__ */ React.createElement("div", { className: "settings-note-box" }, /* @__PURE__ */ React.createElement("span", { className: "note-kicker" }, "KHUYẾN NGHỊ:"), /* @__PURE__ */ React.createElement("p", null, activeGame.appSettings.recommendation))), /* @__PURE__ */ React.createElement("div", { className: "settings-col" }, /* @__PURE__ */ React.createElement("div", { className: "settings-col-header" }, /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "#00c8ff", strokeWidth: "2", strokeLinecap: "square", className: "settings-header-icon", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("rect", { x: "2", y: "6", width: "20", height: "12", rx: "1" }), /* @__PURE__ */ React.createElement("path", { d: "M6 12h4M8 10v4M15 11h.01M17 13h.01" })), /* @__PURE__ */ React.createElement("h4", null, "2. THIẾT LẬP BÊN TRONG GAME")), /* @__PURE__ */ React.createElement("ul", { className: "settings-list" }, activeGame.gameSettings.map((item, idx) => /* @__PURE__ */ React.createElement("li", { key: idx }, /* @__PURE__ */ React.createElement("span", { className: "setting-label" }, item.label), /* @__PURE__ */ React.createElement("span", { className: "setting-value setting-value-highlight" }, item.value)))))), /* @__PURE__ */ React.createElement("div", { className: "game-pro-tip" }, /* @__PURE__ */ React.createElement("div", { className: "tip-badge" }, "LƯU Ý ĐỂ ĐẠT ĐỘ MƯỢT TỐI ĐA"), /* @__PURE__ */ React.createElement("p", { className: "tip-content" }, activeGame.proTip))), /* @__PURE__ */ React.createElement("div", { className: "smoothness-banner" }, /* @__PURE__ */ React.createElement("div", { className: "banner-icon-col" }, /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "#00f59b", strokeWidth: "2", strokeLinecap: "square", className: "banner-lightning-svg", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("polygon", { points: "13 2 3 14 12 14 11 22 21 10 12 10 13 2" }))), /* @__PURE__ */ React.createElement("div", { className: "banner-body" }, /* @__PURE__ */ React.createElement("h4", null, "Bí quyết kết nối mượt nhất: Sử dụng cáp USB Tethering"), /* @__PURE__ */ React.createElement("p", null, "Cắm dây sạc điện thoại vào máy tính và bật tính năng ", /* @__PURE__ */ React.createElement("strong", null, "Chia sẻ kết nối qua USB (USB Tethering)"), " trong phần Cài đặt điện thoại. Độ trễ sẽ giảm xuống ", /* @__PURE__ */ React.createElement("strong", null, "dưới 2ms"), ", tín hiệu truyền liên tục và không bao giờ bị gián đoạn do nhiễu sóng Wi-Fi.")))));
}
function FAQ({ items }) {
  return /* @__PURE__ */ React.createElement("section", { className: "section faq-section", id: "faq", "aria-labelledby": "faq-title" }, /* @__PURE__ */ React.createElement("div", { className: "container faq-layout-grid" }, /* @__PURE__ */ React.createElement("div", { className: "faq-left-col" }, /* @__PURE__ */ React.createElement("p", { className: "section-eyebrow" }, "HỎI ĐÁP"), /* @__PURE__ */ React.createElement("h2", { id: "faq-title", className: "section-main-title" }, "CÂU HỎI THƯỜNG GẶP"), /* @__PURE__ */ React.createElement("p", { className: "faq-sub-desc" }, "Những thắc mắc phổ biến nhất về độ trễ, driver và cấu hình game."), /* @__PURE__ */ React.createElement(
    "a",
    {
      href: "https://github.com/luuhuy03052005-dotcom/WheelReceiver/issues",
      target: "_blank",
      rel: "noopener noreferrer",
      className: "faq-all-link"
    },
    "Hỏi đáp & Báo lỗi trên GitHub ",
    /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true" }, "→")
  )), /* @__PURE__ */ React.createElement("div", { className: "faq-right-col" }, /* @__PURE__ */ React.createElement("div", { className: "faq-accordion-list" }, items.map((item, index) => /* @__PURE__ */ React.createElement("details", { className: "faq-tech-item", key: item.question, open: index === 0 }, /* @__PURE__ */ React.createElement("summary", { className: "faq-tech-summary" }, /* @__PURE__ */ React.createElement("span", { className: "faq-q-text" }, item.question), /* @__PURE__ */ React.createElement("span", { className: "faq-icon-toggle", "aria-hidden": "true" })), /* @__PURE__ */ React.createElement("div", { className: "faq-tech-answer" }, /* @__PURE__ */ React.createElement("p", null, item.answer))))))));
}
const release = {
  status: "unverified",
  channel: null,
  version: null,
  publishedAt: null,
  approvedForWebsite: false,
  approvedAt: null,
  asset: null,
  requirements: null,
  releaseNotesUrl: "https://github.com/luuhuy03052005-dotcom/WheelReceiver/releases"
};
const assetPrefix = "/luuhuy03052005-dotcom/WheelReceiver/releases/download/";
const notesPrefix = "/luuhuy03052005-dotcom/WheelReceiver/releases/tag/";
const validDate = (value) => typeof value === "string" && value.length > 0 && Number.isFinite(Date.parse(value));
function isTrustedUrl(value, pathPrefix) {
  try {
    const u = new URL(value);
    return u.protocol === "https:" && u.hostname === "github.com" && !u.port && !u.username && !u.password && !u.search && !u.hash && u.pathname.startsWith(pathPrefix) && u.pathname.length > pathPrefix.length;
  } catch {
    return false;
  }
}
function canDownload(value) {
  const a = value?.asset;
  const r = value?.requirements;
  if (value?.status !== "verified" || !value.approvedForWebsite || !["beta", "stable"].includes(value.channel) || typeof value.version !== "string" || !value.version.trim() || !validDate(value.publishedAt) || !validDate(value.approvedAt) || !isTrustedUrl(value.releaseNotesUrl, notesPrefix) || !a || !isTrustedUrl(a.url, assetPrefix) || !Number.isFinite(a.sizeBytes) || a.sizeBytes <= 0 || a.os !== "windows" || !["x64", "arm64"].includes(a.arch) || !["installer", "portable"].includes(a.kind) || typeof r?.osLabel !== "string" || !r.osLabel.trim() || typeof r?.cpuLabel !== "string" || !r.cpuLabel.trim() || !Array.isArray(r.dependencies) || !Array.isArray(r.testedConfigurations) || r.testedConfigurations.length === 0) return false;
  if (!/^.+\.(exe|msi|zip)$/i.test(a.name || "") || /^(source|source-code)\./i.test(a.name)) return false;
  if (a.kind === "installer" && !/\.(exe|msi)$/i.test(a.name)) return false;
  if (a.sha256 && !/^[a-f0-9]{64}$/i.test(a.sha256)) return false;
  const assetPath = new URL(a.url).pathname.slice(assetPrefix.length).split("/");
  const notesTag = new URL(value.releaseNotesUrl).pathname.slice(notesPrefix.length);
  try {
    return assetPath.length === 2 && decodeURIComponent(assetPath[0]) === value.version && decodeURIComponent(assetPath[1]) === a.name && decodeURIComponent(notesTag) === value.version;
  } catch {
    return false;
  }
}
function formatBytes(bytes) {
  return `${new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 1 }).format(bytes / 1e6)} MB`;
}
function Download({ release: release2, releasesUrl }) {
  const available = canDownload(release2);
  const beta = available && release2.channel === "beta";
  return /* @__PURE__ */ React.createElement("section", { className: "download-section-wrap", id: "download", "aria-labelledby": "download-title" }, /* @__PURE__ */ React.createElement("div", { className: "section container" }, /* @__PURE__ */ React.createElement("div", { className: "section-header-block" }, /* @__PURE__ */ React.createElement("p", { className: "section-eyebrow" }, "TẢI WHEELRECEIVER"), /* @__PURE__ */ React.createElement("h2", { id: "download-title", className: "section-main-title" }, "BẮT ĐẦU TRÊN MÁY TÍNH CỦA BẠN"), /* @__PURE__ */ React.createElement("p", { className: "section-sub-desc" }, "Phần mềm Receiver chính thức dành cho Windows 10 & 11.")), /* @__PURE__ */ React.createElement("div", { className: "download-panel" }, /* @__PURE__ */ React.createElement("div", { className: "download-copy" }, /* @__PURE__ */ React.createElement("span", { className: "card-sub-tag" }, "BỘ CÀI PC WINDOWS"), /* @__PURE__ */ React.createElement("h3", { className: "download-box-heading" }, "WheelReceiver Desktop"), /* @__PURE__ */ React.createElement("p", { className: `release-badge${available ? " verified" : ""}` }, available ? beta ? "Bản thử nghiệm (Beta)" : "Bản ổn định đã duyệt" : "Bộ cài chưa được xác minh"), available ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("p", { className: "download-description" }, beta ? "Đây là bản thử nghiệm. Vui lòng đọc kỹ ghi chú phát hành trước khi cài." : "Bản phát hành chính thức. Đọc yêu cầu hệ thống bên cạnh trước khi bắt đầu."), /* @__PURE__ */ React.createElement("dl", { className: "release-metadata" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("dt", null, "Phiên bản"), /* @__PURE__ */ React.createElement("dd", null, release2.version)), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("dt", null, "Tên file"), /* @__PURE__ */ React.createElement("dd", { className: "mono-text" }, release2.asset.name)), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("dt", null, "Dung lượng"), /* @__PURE__ */ React.createElement("dd", null, formatBytes(release2.asset.sizeBytes))), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("dt", null, "Ngày phát hành"), /* @__PURE__ */ React.createElement("dd", null, release2.publishedAt.slice(0, 10))))) : /* @__PURE__ */ React.createElement("p", { className: "download-description" }, "Chưa có link bộ cài trực tiếp đã xác minh. Bạn có thể xem danh sách GitHub Releases để tải bản mới nhất."), /* @__PURE__ */ React.createElement("div", { className: "download-actions" }, available ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("a", { className: "button btn-download-primary", href: release2.asset.url }, beta ? "Tải bản thử nghiệm" : "Tải cho Windows", " · ", release2.asset.arch, " ", /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true" }, "↓")), /* @__PURE__ */ React.createElement("a", { className: "text-link", href: release2.releaseNotesUrl }, "Ghi chú phát hành ", /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true" }, "↗")), release2.asset.sha256 && /* @__PURE__ */ React.createElement("p", { className: "checksum" }, "SHA-256: ", /* @__PURE__ */ React.createElement("code", null, release2.asset.sha256))) : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("a", { className: "button btn-download-primary", href: releasesUrl }, "Xem GitHub Releases ", /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true" }, "↗")), /* @__PURE__ */ React.createElement("p", { className: "download-note" }, "Chọn đúng bản cài đặt Windows x64 và đọc ghi chú trước khi dùng.")))), /* @__PURE__ */ React.createElement("aside", { className: "requirements", "aria-labelledby": "requirements-title" }, /* @__PURE__ */ React.createElement("span", { className: "card-sub-tag" }, "YÊU CẦU HỆ THỐNG"), /* @__PURE__ */ React.createElement("h3", { id: "requirements-title", className: "requirements-heading" }, "Bạn cần chuẩn bị"), /* @__PURE__ */ React.createElement("ul", { className: "req-list" }, /* @__PURE__ */ React.createElement("li", null, /* @__PURE__ */ React.createElement("span", { className: "check-mark", "aria-hidden": "true" }, "✓"), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("strong", null, "PC Windows 10 / 11"), /* @__PURE__ */ React.createElement("p", null, available ? `${release2.requirements.osLabel} · ${release2.requirements.cpuLabel}` : "Hệ điều hành Windows 10 hoặc 11 (64-bit)."))), /* @__PURE__ */ React.createElement("li", null, /* @__PURE__ */ React.createElement("span", { className: "check-mark", "aria-hidden": "true" }, "✓"), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("strong", null, "Điện thoại & Mạng nội bộ"), /* @__PURE__ */ React.createElement("p", null, "Mở Controller trên trình duyệt điện thoại và kết nối chung qua cáp USB hoặc Wi-Fi 5GHz."))), /* @__PURE__ */ React.createElement("li", null, /* @__PURE__ */ React.createElement("span", { className: "check-mark", "aria-hidden": "true" }, "✓"), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("strong", null, "Driver Gamepad ảo"), /* @__PURE__ */ React.createElement("p", null, available ? release2.requirements.dependencies.join(", ") || "XInput (Xbox 360) hoặc vJoy driver." : "XInput tiêu chuẩn (có sẵn trên Windows) hoặc vJoy nếu muốn mở rộng 70 nút.")))), /* @__PURE__ */ React.createElement("a", { className: "text-link", href: "#setup" }, "Xem hướng dẫn kết nối chi tiết ", /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true" }, "→"))))), /* @__PURE__ */ React.createElement("div", { className: "cockpit-cta-banner" }, /* @__PURE__ */ React.createElement("div", { className: "container cockpit-banner-inner" }, /* @__PURE__ */ React.createElement("div", { className: "cockpit-banner-copy" }, /* @__PURE__ */ React.createElement("div", { className: "banner-telemetry-tags" }, /* @__PURE__ */ React.createElement("span", { className: "banner-tag tag-mint" }, "< 2MS ZERO-LAG"), /* @__PURE__ */ React.createElement("span", { className: "banner-tag tag-cyan" }, "8-BYTE RAW UDP"), /* @__PURE__ */ React.createElement("span", { className: "banner-tag tag-mint" }, "100% LOCAL LAN"), /* @__PURE__ */ React.createElement("span", { className: "banner-tag tag-cyan" }, "OPEN-SOURCE GPL")), /* @__PURE__ */ React.createElement("h2", null, "BẮT ĐẦU CẦM LÁI THEO CÁCH CỦA BẠN"), /* @__PURE__ */ React.createElement("p", null, "Tải WheelReceiver miễn phí cho PC Windows và biến chiếc điện thoại của bạn thành buồng lái mô phỏng chuyên nghiệp ngay hôm nay.")), /* @__PURE__ */ React.createElement("div", { className: "cockpit-banner-buttons" }, /* @__PURE__ */ React.createElement("a", { className: "btn-mint-solid", href: "#download" }, /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 20 20", fill: "currentColor", className: "btn-svg", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("path", { d: "M2 3.5A1.5 1.5 0 013.5 2h4A1.5 1.5 0 019 3.5v4A1.5 1.5 0 017.5 9h-4A1.5 1.5 0 012 7.5v-4zM11 3.5A1.5 1.5 0 0112.5 2h4A1.5 1.5 0 0118 3.5v4A1.5 1.5 0 0116.5 9h-4A1.5 1.5 0 0111 7.5v-4zM2 12.5A1.5 1.5 0 013.5 11h4A1.5 1.5 0 019 12.5v4A1.5 1.5 0 017.5 18h-4A1.5 1.5 0 012 16.5v-4zM11 12.5a1.5 1.5 0 011.5-1.5h4a1.5 1.5 0 011.5 1.5v4a1.5 1.5 0 01-1.5 1.5h-4a1.5 1.5 0 01-1.5-1.5v-4z" })), /* @__PURE__ */ React.createElement("span", null, "TẢI CHO WINDOWS (64-BIT)")), /* @__PURE__ */ React.createElement("a", { className: "btn-cyan-outline", href: "#setup" }, /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 20 20", fill: "currentColor", className: "btn-svg", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("path", { d: "M7 2a2 2 0 00-2 2v12a2 2 0 002 2h6a2 2 0 002-2V4a2 2 0 00-2-2H7zm3 14a1 1 0 100-2 1 1 0 000 2z" })), /* @__PURE__ */ React.createElement("span", null, "MỞ BÀN ĐIỀU KHIỂN WEB"))))));
}
function Footer({ links: links2 }) {
  return /* @__PURE__ */ React.createElement("footer", { className: "site-footer", id: "footer", "aria-labelledby": "footer-brand-title" }, /* @__PURE__ */ React.createElement("div", { className: "container footer-main-grid" }, /* @__PURE__ */ React.createElement("div", { className: "footer-brand-column" }, /* @__PURE__ */ React.createElement("a", { className: "brand", href: "#main-content", id: "footer-brand-title" }, /* @__PURE__ */ React.createElement("svg", { className: "brand-icon", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "square" }, /* @__PURE__ */ React.createElement("circle", { cx: "12", cy: "12", r: "9", stroke: "currentColor" }), /* @__PURE__ */ React.createElement("circle", { cx: "12", cy: "12", r: "3", stroke: "#00f59b", strokeWidth: "2.5" }), /* @__PURE__ */ React.createElement("path", { d: "M12 3v3M12 18v3M3 12h3M18 12h3", stroke: "currentColor" }), /* @__PURE__ */ React.createElement("path", { d: "M12 3v3", stroke: "#00f59b", strokeWidth: "3" })), /* @__PURE__ */ React.createElement("span", { className: "brand-name" }, "WHEEL", /* @__PURE__ */ React.createElement("span", { className: "accent-text" }, "RECEIVER"))), /* @__PURE__ */ React.createElement("p", { className: "footer-brand-desc" }, "Biến điện thoại thành vô lăng, bàn đạp và cần số cho PC Windows qua mạng nội bộ. Mã nguồn mở 100%."), /* @__PURE__ */ React.createElement(
    "a",
    {
      className: "footer-chamfer-btn",
      href: links2.source,
      target: "_blank",
      rel: "noopener noreferrer",
      title: "Xem mã nguồn WheelReceiver trên GitHub"
    },
    /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", fill: "currentColor", className: "footer-btn-icon", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("path", { fillRule: "evenodd", clipRule: "evenodd", d: "M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" })),
    /* @__PURE__ */ React.createElement("span", null, "GITHUB")
  )), /* @__PURE__ */ React.createElement("div", { className: "footer-links-column" }, /* @__PURE__ */ React.createElement("h4", { className: "footer-col-title" }, "SẢN PHẨM"), /* @__PURE__ */ React.createElement("ul", { className: "footer-nav-list" }, /* @__PURE__ */ React.createElement("li", null, /* @__PURE__ */ React.createElement("a", { href: "#setup" }, "Cách kết nối")), /* @__PURE__ */ React.createElement("li", null, /* @__PURE__ */ React.createElement("a", { href: "#features" }, "Tính năng")), /* @__PURE__ */ React.createElement("li", null, /* @__PURE__ */ React.createElement("a", { href: "#game-guides" }, "Tối ưu game")), /* @__PURE__ */ React.createElement("li", null, /* @__PURE__ */ React.createElement("a", { href: "#download" }, "Tải về PC")))), /* @__PURE__ */ React.createElement("div", { className: "footer-links-column" }, /* @__PURE__ */ React.createElement("h4", { className: "footer-col-title" }, "HỖ TRỢ"), /* @__PURE__ */ React.createElement("ul", { className: "footer-nav-list" }, /* @__PURE__ */ React.createElement("li", null, /* @__PURE__ */ React.createElement("a", { href: "#faq" }, "Hỏi đáp")), /* @__PURE__ */ React.createElement("li", null, /* @__PURE__ */ React.createElement("a", { href: "#setup" }, "Hướng dẫn USB Tethering")), /* @__PURE__ */ React.createElement("li", null, /* @__PURE__ */ React.createElement("a", { href: `${links2.source}/blob/main/docs/PROTOCOL.md`, target: "_blank", rel: "noopener noreferrer" }, "Giao thức Protocol v1 ↗")), /* @__PURE__ */ React.createElement("li", null, /* @__PURE__ */ React.createElement("a", { href: links2.issues, target: "_blank", rel: "noopener noreferrer" }, "Báo lỗi & Góp ý ↗")))), /* @__PURE__ */ React.createElement("div", { className: "footer-links-column" }, /* @__PURE__ */ React.createElement("h4", { className: "footer-col-title" }, "KỸ THUẬT"), /* @__PURE__ */ React.createElement("ul", { className: "footer-nav-list" }, /* @__PURE__ */ React.createElement("li", null, /* @__PURE__ */ React.createElement("a", { href: links2.source, target: "_blank", rel: "noopener noreferrer" }, "Mã nguồn GitHub ↗")), /* @__PURE__ */ React.createElement("li", null, /* @__PURE__ */ React.createElement("a", { href: links2.releases, target: "_blank", rel: "noopener noreferrer" }, "Bản phát hành Releases ↗")), /* @__PURE__ */ React.createElement("li", null, /* @__PURE__ */ React.createElement("a", { href: "https://sourceforge.net/projects/vjoystick/", target: "_blank", rel: "noopener noreferrer" }, "Driver ảo vJoy ↗")), /* @__PURE__ */ React.createElement("li", null, /* @__PURE__ */ React.createElement("a", { href: `${links2.source}/blob/main/LICENSE`, target: "_blank", rel: "noopener noreferrer" }, "Giấy phép mã nguồn MIT ↗")))), /* @__PURE__ */ React.createElement("div", { className: "footer-links-column footer-lang-column" }, /* @__PURE__ */ React.createElement("h4", { className: "footer-col-title" }, "NGÔN NGỮ"), /* @__PURE__ */ React.createElement("ul", { className: "footer-nav-list" }, /* @__PURE__ */ React.createElement("li", null, /* @__PURE__ */ React.createElement("strong", { className: "lang-active" }, "Tiếng Việt")), /* @__PURE__ */ React.createElement("li", null, /* @__PURE__ */ React.createElement("span", { className: "lang-muted" }, "English")), /* @__PURE__ */ React.createElement("li", null, /* @__PURE__ */ React.createElement("span", { className: "lang-muted" }, "Português (Brasil)")), /* @__PURE__ */ React.createElement("li", null, /* @__PURE__ */ React.createElement("span", { className: "lang-muted" }, "Bahasa Indonesia")), /* @__PURE__ */ React.createElement("li", null, /* @__PURE__ */ React.createElement("span", { className: "lang-muted" }, "Español")), /* @__PURE__ */ React.createElement("li", null, /* @__PURE__ */ React.createElement("span", { className: "lang-muted" }, "日本語"))))), /* @__PURE__ */ React.createElement("div", { className: "footer-bottom-bar" }, /* @__PURE__ */ React.createElement("div", { className: "container bottom-bar-inner" }, /* @__PURE__ */ React.createElement("span", { className: "footer-copy-text" }, "© 2026 WHEELRECEIVER PROJECT"), /* @__PURE__ */ React.createElement("p", { className: "footer-disclaimer-text" }, "WheelReceiver là phần mềm độc lập mã nguồn mở, không liên kết với Microsoft, Forza, Assetto Corsa hay BeamNG. Các tựa game là nhãn hiệu của chủ sở hữu tương ứng."))));
}
const repo = "https://github.com/luuhuy03052005-dotcom/WheelReceiver";
const links = {
  source: repo,
  releases: `${repo}/releases`,
  issues: `${repo}/issues`
};
const product = {
  name: "WheelReceiver",
  headline: {
    intro: "Điện thoại của bạn.",
    accent: "Tay lái của bạn."
  },
  description: "Vô lăng, bàn đạp và cần số trên màn hình cảm ứng. Ghép nối điện thoại với PC Windows qua mạng nội bộ."
};
const gameGuides = [
  {
    id: "forza",
    name: "Forza Horizon 5 / 4",
    badge: "Đua xe thế giới mở",
    backend: "XInput (Xbox 360 controller)",
    mode: "Số tự động AT hoặc MT (Lên/Xuống số)",
    steerRange: "540° – 720°",
    appSettings: {
      tickRate: "100 Hz",
      smoothing: "15% – 20%",
      deadzone: "0%",
      recommendation: "Dùng chuẩn XInput để Forza tự động nhận diện như tay cầm Xbox chính thức mà không cần cài thêm driver phức tạp."
    },
    gameSettings: [
      { label: "Steering Linearity (Độ tuyến tính góc lái)", value: "50 (Chuẩn tỷ lệ 1:1)" },
      { label: "Steering Deadzone Inside (Vùng chết trong)", value: "0 (Phản hồi nhạy ngay khi chạm)" },
      { label: "Steering Deadzone Outside (Vùng chết ngoài)", value: "100 (Hết hành trình)" },
      { label: "Controller Layout (Sơ đồ tay cầm)", value: "Default Gamepad Layout 1" },
      { label: "Acceleration & Deceleration Deadzone", value: "0 Inside / 100 Outside" }
    ],
    proTip: "Trong menu Settings -> Advanced Controls của Forza, việc kéo Steering Deadzone Inside về 0 sẽ triệt tiêu hoàn toàn độ trễ ảo, giúp xe đánh lái tức thì theo từng chuyển động ngón tay."
  },
  {
    id: "ets2",
    name: "Euro Truck Simulator 2 / ATS",
    badge: "Mô phỏng xe tải đường dài",
    backend: "vJoy (Hỗ trợ 70 nút & trục mở rộng)",
    mode: "H-Pattern (Hộp số sàn Range / Splitter)",
    steerRange: "900° – 1080°",
    appSettings: {
      tickRate: "60 Hz – 100 Hz",
      smoothing: "25% (Êm ái cho vô lăng xe tải lớn)",
      deadzone: "0%",
      recommendation: "Chọn Profile ETS2 trong WheelReceiver để mở khóa các nút chức năng xe tải: Cần gạt xi-nhan, gạt mưa, đèn pha/cos, phanh động cơ Retarder."
    },
    gameSettings: [
      { label: "Kiểu điều khiển (Controller Type)", value: "Vô lăng (Wheel) qua vJoy Device" },
      { label: "Steering Sensitivity (Độ nhạy vô lăng)", value: "100% (Kéo tối đa sang phải)" },
      { label: "Steering Non-Linearity (Phi tuyến)", value: "0% (Kéo kịch sang trái để góc quay 1:1)" },
      { label: "Kiểu hộp số (Transmission Type)", value: "H-Shifter (Range-Splitter 12–18 số)" },
      { label: "Trục côn (Clutch Axis)", value: "vJoy Slider 1 (Centered/Inverted)" }
    ],
    proTip: "Kéo thanh Steering Non-Linearity về 0% là thiết lập cốt lõi: góc xoay 900° trên điện thoại sẽ khớp từng milimet với vô lăng trong cabin xe tải, hoàn toàn không bị giật lệch tâm."
  },
  {
    id: "beamng",
    name: "BeamNG.drive",
    badge: "Vật lý phá hủy & Mô phỏng xe hơi",
    backend: "vJoy hoặc XInput",
    mode: "H-Pattern 6 cấp + Côn tay (MTC)",
    steerRange: "900°",
    appSettings: {
      tickRate: "100 Hz (Tần số phản hồi vật lý cao)",
      smoothing: "10% – 15%",
      deadzone: "0%",
      recommendation: "Kích hoạt bàn đạp Côn và hộp số 6 cấp để cảm nhận điểm bắt côn (clutch bite point), đề-pa dốc và chết máy thực tế."
    },
    gameSettings: [
      { label: "Steering Filter (Bộ lọc góc lái)", value: "Direct (Khuyến nghị) hoặc Gamepad Smooth" },
      { label: "Steering Linearity", value: "1.0" },
      { label: "Steering Deadzone", value: "0.00" },
      { label: "Clutch / Gearbox Behavior", value: "Realistic Manual (Số sàn chân thực)" },
      { label: "Force Feedback Filter", value: "Tắt (Tránh xung đột tín hiệu ảo)" }
    ],
    proTip: "Trong menu Controls -> Hardware của BeamNG, chọn bộ lọc Direct thay vì Keyboard/Gamepad để thuật toán vật lý của BeamNG nhận tín hiệu góc xoay thô trực tiếp, phản hồi cua cực kỳ sắc sảo."
  },
  {
    id: "assetto",
    name: "Assetto Corsa / Dirt Rally",
    badge: "Mô phỏng đua xe thể thao (Sim Racing)",
    backend: "vJoy hoặc XInput",
    mode: "H-Pattern hoặc MT Sequential (Lên/xuống số)",
    steerRange: "900° (Hoặc 540° cho Dirt Rally)",
    appSettings: {
      tickRate: "100 Hz – 120 Hz",
      smoothing: "10% (Tối đa hóa độ nhạy)",
      deadzone: "0%",
      recommendation: "Khuyến nghị kết nối qua cáp USB Tethering để đạt độ trễ phản hồi dưới 2ms khi drift hoặc ôm cua ở tốc độ 200+ km/h."
    },
    gameSettings: [
      { label: "Steering Gamma (Hệ số cong)", value: "1.0 (Hoàn toàn tuyến tính)" },
      { label: "Steering Filter", value: "0%" },
      { label: "Speed Sensitivity (Giảm lái theo tốc độ)", value: "0 (Tránh bị game can thiệp góc cua)" },
      { label: "Brake Gamma (Độ nén phanh)", value: "1.8 – 2.4 (Cảm giác đạp phanh mút dần)" },
      { label: "Deadzone Ga & Phanh", value: "0%" }
    ],
    proTip: "Hãy tắt Speed Sensitivity về 0 trong Content Manager / Game Settings. Điều này giúp bạn kiểm soát góc lái độc lập 100% thay vì bị game can thiệp tự động giảm góc lái khi chạy tốc độ cao."
  }
];
const faqs = [
  {
    question: "Làm sao để điều khiển mượt mà nhất, không bị trễ hay giật khựng?",
    answer: 'Cách tối ưu nhất là sử dụng cáp USB Tethering (cắm cáp sạc USB nối điện thoại với PC -> bật "Chia sẻ kết nối qua USB" trên điện thoại). Độ trễ sẽ giảm xuống dưới 2ms, tín hiệu liên tục 100Hz. Ngoài ra, trong cài đặt game hãy giảm Deadzone Inside về 0 và chỉnh Steering Linearity về 50 (hoặc 1.0) theo hướng dẫn ở mục Tối Ưu Game.'
  },
  {
    question: "Tôi nên chọn chuẩn xuất XInput hay vJoy cho game của mình?",
    answer: "Với các game arcade / simcade như Forza Horizon, Need for Speed, The Crew: Chọn XInput để game nhận diện như tay cầm Xbox 360 tiêu chuẩn (không cần cài driver thêm). Với các game mô phỏng nâng cao như Euro Truck Simulator 2, BeamNG.drive, Assetto Corsa: Chọn vJoy để hỗ trợ tới 70 nút, gán riêng từng vị trí hộp số sàn 6 cấp H-pattern, lẫy số, xi-nhan và cần gạt."
  },
  {
    question: "Điện thoại và máy tính kết nối với nhau bằng những cách nào?",
    answer: "Bạn có thể kết nối bằng 2 cách: (1) Mạng Wi-Fi nội bộ: Điện thoại và PC kết nối chung vào 1 mạng Wi-Fi (khuyên dùng Wi-Fi 5GHz để tránh nhiễu sóng). (2) Cáp USB Tethering: Cắm dây sạc USB từ điện thoại vào PC và bật USB Tethering. Ứng dụng tự động cấp địa chỉ IP nội bộ an toàn và nhanh nhất."
  },
  {
    question: "Làm thế nào để quét mã QR và đăng nhập lần đầu?",
    answer: "Khi mở WheelReceiver trên máy tính, phần mềm sẽ hiển thị một mã QR kèm địa chỉ IP và mã PIN 6 số (ví dụ: 582491). Bạn chỉ cần mở camera điện thoại quét mã QR hoặc gõ địa chỉ IP vào trình duyệt di động, sau đó nhập mã PIN là hệ thống tự động lưu token xác thực vĩnh viễn cho những lần chơi sau."
  },
  {
    question: "Tại sao xoay điện thoại mà trong game xe phản hồi chậm hoặc không mượt?",
    answer: "Nguyên nhân thường do cài đặt mặc định trong game có vùng chết (Deadzone) quá lớn hoặc bật tính năng Speed Sensitivity (tự hãm góc cua theo tốc độ). Hãy vào mục Options -> Controls của game: đưa Deadzone về 0, chỉnh Linearity về 50 (hoặc 1.0) và chọn bộ lọc lái sang Direct hoặc Gamepad Smooth."
  },
  {
    question: "Cách dùng hộp số sàn H-Pattern và chân côn (Clutch) trong ETS2 và BeamNG?",
    answer: 'Trong WheelReceiver, bạn chuyển chế độ hộp số sang H-Pattern hoặc MTC (Manual + Clutch). Trong game (ETS2/BeamNG), vào phần cài đặt hộp số chọn kiểu "H-Shifter / Manual Realistic", sau đó gán các số 1 đến 6 và số lùi R tương ứng với các nút từ phần mềm gửi sang.'
  },
  {
    question: "Có cần tắt Windows Defender Firewall để kết nối không?",
    answer: 'Không cần tắt toàn bộ tường lửa. Lần đầu mở WheelReceiver trên Windows, bạn chỉ cần nhấn "Allow Access" khi Windows hiển thị thông báo tường lửa. Nếu lỡ bấm chặn, bạn chỉ cần nhấn nút "Kiểm tra Firewall" trên giao diện Receiver để phần mềm tự động tạo quy tắc cho phép cổng 32178.'
  },
  {
    question: "Tôi có thể vừa chơi vừa cắm sạc điện thoại không?",
    answer: "Hoàn toàn được! Đặc biệt khi sử dụng kết nối qua cáp USB Tethering, máy tính sẽ vừa truyền tín hiệu điều khiển siêu tốc vừa cấp nguồn sạc liên tục cho điện thoại, bạn có thể thỏa sức lái xe nhiều giờ liền mà không lo hết pin."
  }
];
function App() {
  return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("a", { className: "skip-link", href: "#main-content" }, "Chuyển tới nội dung chính"), /* @__PURE__ */ React.createElement(Header, null), /* @__PURE__ */ React.createElement("main", { id: "main-content", tabIndex: -1 }, /* @__PURE__ */ React.createElement(Hero, { product }), /* @__PURE__ */ React.createElement(Setup, null), /* @__PURE__ */ React.createElement(Features, null), /* @__PURE__ */ React.createElement(GameGuides, { guides: gameGuides }), /* @__PURE__ */ React.createElement(FAQ, { items: faqs }), /* @__PURE__ */ React.createElement(Download, { release, releasesUrl: links.releases })), /* @__PURE__ */ React.createElement(Footer, { links }));
}
function render() {
  return renderToString(/* @__PURE__ */ React.createElement(App, null));
}
export {
  render
};
