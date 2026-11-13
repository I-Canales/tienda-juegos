const webpack = require("webpack");

module.exports = function (config) {
  config.set({
    frameworks: ["jasmine", "webpack"],

    files: [
      { pattern: "tests/tienda.test.jsx", watched: false }
    ],

    preprocessors: {
      "tests/tienda.test.jsx": ["webpack"]
    },

    webpack: {
      mode: "development",
      devtool: "inline-source-map",

      plugins: [
        new webpack.DefinePlugin({
          "process.env.PUBLIC_URL": JSON.stringify("")
        })
      ],

      resolve: {
        extensions: [".js", ".jsx"]
      },

      module: {
        rules: [
          {
            test: /\.jsx?$/,
            exclude: /node_modules/,
            use: {
              loader: "babel-loader",
              options: {
                presets: [
                  [
                    "@babel/preset-env",
                    { targets: { chrome: "120" } }
                  ],
                  [
                    "@babel/preset-react",
                    { runtime: "automatic" }
                  ]
                ],

                plugins: [
                  [
                    "istanbul",
                    {
                      include: ["src/**/*.js", "src/**/*.jsx"]
                    }
                  ]
                ]
              }
            }
          }
        ]
      }
    },

    reporters: ["progress", "coverage"],

    coverageReporter: {
      dir: "coverage",
      subdir: ".",
      reporters: [
        { type: "html" },
        { type: "text-summary" }
      ]
    },

    browsers: ["ChromeHeadless"],
    singleRun: true
  });
};