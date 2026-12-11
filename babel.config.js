module.exports = function (api) {
  api.cache(true);
  return {
    presets: [['babel-preset-expo', { jsxImportSource: 'nativewind' }], 'nativewind/babel'],
    // Radix (used by @rn-primitives on web) ships static class blocks.
    plugins: ['@babel/plugin-transform-class-static-block'],
  };
};
