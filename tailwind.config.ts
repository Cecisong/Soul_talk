import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#24313A",
        paper: "#F7F3EB",
        mist: "#E5E8E0",
        moss: "#8DAA91",
        peach: "#F4C9AF",
        clay: "#C68E72",
        lake: "#7BA7B4"
      },
      fontFamily: {
        sans: [
          "\"Noto Sans SC\"",
          "\"PingFang SC\"",
          "\"Microsoft YaHei\"",
          "sans-serif"
        ]
      },
      boxShadow: {
        soft: "0 20px 60px rgba(67, 83, 78, 0.14)"
      }
    }
  },
  plugins: []
};

export default config;
