(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const showSwitch = $('showSwitch');
  const speechSwitch = $('speechSwitch');
  const wanderSwitch = $('wanderSwitch');
  const DEFAULTS = { speech: true, wander: true };

  const persistSettings = () => {
    chrome.storage.local.set({
      nanySettings: {
        speech: speechSwitch ? speechSwitch.checked : true,
        wander: wanderSwitch ? wanderSwitch.checked : true,
      },
    });
  };

  document.addEventListener('DOMContentLoaded', () => {
    chrome.storage.local.get({ nanyShow: true, nanySettings: DEFAULTS }, (r) => {
      if (showSwitch) showSwitch.checked = r.nanyShow !== false;
      const s = { ...DEFAULTS, ...(r.nanySettings || {}) };
      if (speechSwitch) speechSwitch.checked = s.speech !== false;
      if (wanderSwitch) wanderSwitch.checked = s.wander !== false;
    });
  });

  showSwitch?.addEventListener('change', () => {
    chrome.storage.local.set({ nanyShow: showSwitch.checked });
  });
  [speechSwitch, wanderSwitch].forEach((el) => el?.addEventListener('change', persistSettings));

  chrome.storage.onChanged.addListener((changes) => {
    if (changes.nanyShow && showSwitch) showSwitch.checked = changes.nanyShow.newValue !== false;
    if (changes.nanySettings?.newValue) {
      const s = { ...DEFAULTS, ...changes.nanySettings.newValue };
      if (speechSwitch) speechSwitch.checked = s.speech !== false;
      if (wanderSwitch) wanderSwitch.checked = s.wander !== false;
    }
  });
})();
