module.exports = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: {
    colors: { pine: "#0D2B27", bone: "#E8ECE1", amber: "#F0A81E" },
    fontFamily: { display: ["var(--f-display)", "sans-serif"], body: ["var(--f-body)", "serif"] },
  } },
};
