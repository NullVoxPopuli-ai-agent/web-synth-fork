"use strict";

if (typeof module !== "undefined") {
  module.exports = {
    test_page: "tests/index.html?hidepassed",
    cwd: "dist",
    disable_watching: true,
    launch_in_ci: ["Chrome"],
    launch_in_dev: ["Chrome"],
    browser_start_timeout: 120,
    // on a busy machine, the page can take a while to find its way back to the runner
    browser_disconnect_timeout: 60,
    browser_args: {
      Chrome: {
        ci: [
          // --no-sandbox is needed when running Chrome inside a container
          process.env.CI ? "--no-sandbox" : null,
          "--autoplay-policy=no-user-gesture-required",
          "--headless",
          "--disable-dev-shm-usage",
          "--disable-software-rasterizer",
          "--mute-audio",
          "--remote-debugging-port=0",
          "--window-size=1440,900",
        ].filter(Boolean),
      },
    },
  };
}
