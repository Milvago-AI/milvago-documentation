// Docusaurus loads html-minifier-terser but minifies this site with SWC (`future.v4`). Every
// published version is vulnerable, so this stand-in replaces it. It fails loudly if a change of
// configuration ever makes the build call it.
exports.minify = async () => {
  throw new Error('html-minifier-terser is replaced by a stand-in: minify HTML with SWC.');
};
