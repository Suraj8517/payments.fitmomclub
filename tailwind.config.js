export default {
  future: { hoverOnlyWhenSupported: true }, // hover: styles only on devices that can hover (no stuck hover after a tap on iPhone)
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: { extend: { fontFamily: { serif: ['"Instrument Serif"', "Georgia", "serif"], sans: ["Inter", "system-ui", "sans-serif"] } } },
  plugins: [],
};
