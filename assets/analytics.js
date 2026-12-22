// Google Analytics 4. Paste the measurement ID from
// Admin > Data streams > (your web stream) below. Until then this file does nothing.
const MEASUREMENT_ID = "G-XXXXXXXXXX";

const configured = /^G-[A-Z0-9]+$/.test(MEASUREMENT_ID) && MEASUREMENT_ID !== "G-XXXXXXXXXX";
const isLocal = ["localhost", "127.0.0.1", "[::1]", ""].includes(location.hostname);
// Honour visitors who have asked not to be tracked.
const optedOut = navigator.globalPrivacyControl === true || navigator.doNotTrack === "1";

if (configured && !isLocal && !optedOut) {
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };
  window.gtag("js", new Date());
  // Visitor counts only: no ad personalisation or cross-site Google signals.
  window.gtag("config", MEASUREMENT_ID, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`;
  document.head.append(script);
}
