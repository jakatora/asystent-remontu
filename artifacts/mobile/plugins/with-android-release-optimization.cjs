const { withGradleProperties, withAppBuildGradle, withDangerousMod } = require('expo/config-plugins');
const fs = require('node:fs/promises');
const path = require('node:path');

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
  config = withAppBuildGradle(config, mod => {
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
  return withDangerousMod(config, ['android', async mod => {
    // SDK54 reflects on this annotation when reading SQLite, image-picker and
    // SecureStore options. Keep the upstream fix without upgrading dependencies.
    // https://github.com/expo/expo/pull/51206
    const file = path.join(mod.modRequest.platformProjectRoot, 'app', 'proguard-rules.pro');
    const contents = await fs.readFile(file, 'utf8');
    const marker = '# Asystent Remontu: Expo record reflection';
    const rule = '-keep @interface expo.modules.kotlin.records.Field { *; }';
    if (!contents.includes(rule)) {
      await fs.writeFile(file, `${contents.trimEnd()}\n\n${marker}\n${rule}\n`);
    }
    return mod;
  }]);
};
