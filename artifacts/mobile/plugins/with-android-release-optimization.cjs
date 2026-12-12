const { withGradleProperties, withAppBuildGradle } = require('expo/config-plugins');

// source: https://docs.expo.dev/config-plugins/mods/
// source: https://developer.android.com/build/shrink-code
// Expo SDK54's generated app/build.gradle reads these properties only for release.
module.exports = function withAndroidReleaseOptimization(config) {
  config = withGradleProperties(config, mod => {
    const releaseProperties = {
      'android.enableMinifyInReleaseBuilds': 'true',
      'android.enableShrinkResourcesInReleaseBuilds': 'true',
    };
    mod.modResults = mod.modResults.filter(
      item => item.type !== 'property' || !(item.key in releaseProperties),
    );
    for (const [key, value] of Object.entries(releaseProperties)) {
      mod.modResults.push({ type: 'property', key, value });
    }
    return mod;
  });
  return withAppBuildGradle(config, mod => {
    const { language, contents } = mod.modResults;
    if (language !== 'groovy') throw new Error('Review Android release optimization for the new Gradle template.');
    const legacy = /getDefaultProguardFile\((["'])proguard-android\.txt\1\)/g;
    const optimized = /getDefaultProguardFile\((["'])proguard-android-optimize\.txt\1\)/g;
    const matches = [...contents.matchAll(legacy)].length + [...contents.matchAll(optimized)].length;
    if (matches !== 1) throw new Error('Expected exactly one Android release ProGuard configuration.');
    // The older default contains -dontoptimize; use Android's supported optimizing rules.
    mod.modResults.contents = contents.replace(legacy, 'getDefaultProguardFile("proguard-android-optimize.txt")');
    return mod;
  });
};
