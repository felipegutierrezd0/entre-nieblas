/* Aplica sobre js/i18n.js los cambios guardados desde el panel /admin (Supabase, site_content.override).
 * Lo usan: el servidor (genera js/content.js), tools/prerender.mjs y el propio panel. */
(function (root) {
  function apply(w, o) {
    if (!o) return w;
    Object.keys(o).forEach(function (k) {
      var v = o[k];
      if (k === 'EN_T') { ['es', 'en'].forEach(function (l) { w.EN_T[l] = Object.assign({}, w.EN_T[l], (v || {})[l]); }); }
      else if (k === 'EN_CONFIG' || k === 'EN_ALT') w[k] = Object.assign({}, w[k], v);
      else if (k === 'EN_STORY') { var b = w.EN_STORY || {}; w.EN_STORY = { photos: Object.assign({}, b.photos, v.photos), slots: Object.assign({}, b.slots, v.slots), videos: v.videos || b.videos, strip: v.strip || b.strip }; }
      else w[k] = v;
    });
    return w;
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = apply; else root.ENApplyContent = apply;
})(typeof window !== 'undefined' ? window : this);
