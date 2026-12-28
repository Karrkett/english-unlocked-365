export default {
  devIndicators: false,
  ...(process.env.PAGES_BUILD === "1" && {
    output: "export",
    basePath: "/english-unlocked-365",
    trailingSlash: true,
  }),
};
