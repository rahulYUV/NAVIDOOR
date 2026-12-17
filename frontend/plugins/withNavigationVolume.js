const { withMainActivity } = require('expo/config-plugins');

// Android only, in a foreground native build. Expo Go cannot install activity overrides.
// Forward both presses so TalkBack and normal volume controls keep working.
const handler = `
  private var lastVolumeDownAt = -1L

  override fun dispatchKeyEvent(event: android.view.KeyEvent): Boolean {
    if (event.keyCode == android.view.KeyEvent.KEYCODE_VOLUME_DOWN &&
        event.action == android.view.KeyEvent.ACTION_DOWN && event.repeatCount == 0 && hasWindowFocus()) {
      if (lastVolumeDownAt >= 0 && event.eventTime - lastVolumeDownAt in 1L..420L) {
        lastVolumeDownAt = -1L
        (application as? com.facebook.react.ReactApplication)?.reactHost?.currentReactContext
          ?.emitDeviceEvent("NavidoorVolumeDown", null)
      } else {
        lastVolumeDownAt = event.eventTime
      }
    }
    return super.dispatchKeyEvent(event)
  }
`;

function addShortcut(source) {
  if (source.includes('NavidoorVolumeDown')) return source;
  const anchor = /class MainActivity\s*:\s*ReactActivity\(\)\s*\{/;
  if (!anchor.test(source)) throw new Error('Expected the Expo Kotlin MainActivity');
  return source.replace(anchor, match => match + handler);
}

module.exports = config => withMainActivity(config, mod => {
  mod.modResults.contents = addShortcut(mod.modResults.contents);
  return mod;
});
module.exports.addShortcut = addShortcut;
