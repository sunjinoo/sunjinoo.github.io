(function() {
    "use strict";
    var I18N = window.DSX_I18N || {};
    var LANGS = [ "en", "ar", "fr", "es", "de", "pt-BR", "zh-CN" ];
    var DATA = window.DSX_DATA || {
        pages: [],
        skins: [],
        themes: [],
        plugins: [],
        palettes: [],
        shapes: [],
        targets: []
    };
    var root = document.documentElement;
    var UI = {
        "one element": {
            ar: "عنصر واحد",
            fr: "un seul élément",
            es: "un solo elemento",
            de: "ein einzelnes Element",
            "pt-BR": "um elemento",
            "zh-CN": "一个元素"
        },
        "whole interface": {
            ar: "الواجهة كاملة",
            fr: "toute l'interface",
            es: "toda la interfaz",
            de: "ganze Oberfläche",
            "pt-BR": "toda a interface",
            "zh-CN": "整个界面"
        },
        Bundled: {
            ar: "مدمجة",
            fr: "Intégré",
            es: "Incluido",
            de: "Enthalten",
            "pt-BR": "Incluído",
            "zh-CN": "内置"
        },
        "Third party": {
            ar: "طرف ثالث",
            fr: "Tiers",
            es: "Terceros",
            de: "Drittanbieter",
            "pt-BR": "Terceiros",
            "zh-CN": "第三方"
        },
        dark: {
            ar: "داكن",
            fr: "sombre",
            es: "oscuro",
            de: "dunkel",
            "pt-BR": "escuro",
            "zh-CN": "深色"
        },
        light: {
            ar: "فاتح",
            fr: "clair",
            es: "claro",
            de: "hell",
            "pt-BR": "claro",
            "zh-CN": "浅色"
        },
        "built in": {
            ar: "مدمج",
            fr: "intégré",
            es: "incluido",
            de: "integriert",
            "pt-BR": "incluído",
            "zh-CN": "内置"
        },
        "No matching results.": {
            ar: "لا نتائج مطابقة.",
            fr: "Aucun résultat.",
            es: "No hay resultados.",
            de: "Keine Treffer."
        },
        Page: {
            ar: "صفحة",
            fr: "Page",
            es: "Página",
            de: "Seite"
        },
        Skin: {
            ar: "سكين",
            fr: "Skin",
            es: "Skin",
            de: "Skin"
        },
        Theme: {
            ar: "ثيم",
            fr: "Thème",
            es: "Tema",
            de: "Theme"
        },
        Plugin: {
            ar: "إضافة",
            fr: "Plugin",
            es: "Plugin",
            de: "Plugin"
        }
    };
    function dict(lang) {
        return I18N[lang] || {};
    }
    var langLoading = {}, langFailed = {};
    function hasDict(lang) {
        var table = I18N[lang];
        if (!table) return false;
        for (var k in table) {
            if (Object.prototype.hasOwnProperty.call(table, k)) return true;
        }
        return false;
    }
    function loadDict(lang, cb) {
        if (langLoading[lang]) return;
        langLoading[lang] = true;
        var s = document.createElement("script");
        s.src = (window.__DSX_ROOT || "") + "assets/js/i18n-" + lang + ".js";
        s.onload = function() {
            I18N = window.DSX_I18N || I18N;
            langLoading[lang] = false;
            cb(hasDict(lang));
        };
        s.onerror = function() {
            langLoading[lang] = false;
            cb(false);
        };
        document.head.appendChild(s);
    }
    var LANG_FAIL = {
        ar: [ "لم تُحمّل الترجمة العربية، والصفحة لا تُعرض بالإنجليزية.", "إعادة المحاولة" ],
        fr: [ "La traduction n'a pas pu être chargée, et la page ne s'affiche pas en anglais.", "Réessayer" ],
        es: [ "No se pudo cargar la traducción, y la página no se muestra en inglés.", "Reintentar" ],
        de: [ "Die Übersetzung konnte nicht geladen werden, und die Seite erscheint nicht auf Englisch.", "Erneut versuchen" ],
        "pt-BR": [ "A tradução não carregou, e a página não aparece em inglês.", "Tentar de novo" ],
        "zh-CN": [ "翻译未能加载，页面不会以英文显示。", "重试" ]
    };
    function showLangFailure(lang) {
        if (document.getElementById("langFail")) return;
        var pair = LANG_FAIL[lang] || LANG_FAIL.ar;
        var box = document.createElement("div");
        box.id = "langFail";
        box.className = "lang-fail";
        box.setAttribute("dir", lang === "ar" ? "rtl" : "ltr");
        box.setAttribute("lang", lang);
        var p = document.createElement("p");
        p.textContent = pair[0];
        var b = document.createElement("button");
        b.type = "button";
        b.className = "btn btn-primary";
        b.textContent = pair[1];
        b.addEventListener("click", function() {
            location.reload();
        });
        box.appendChild(p);
        box.appendChild(b);
        document.body.appendChild(box);
    }
    function tr(lang, key) {
        var v = dict(lang)[key];
        return v === undefined || v === null ? key : v;
    }
    function curLang() {
        return root.getAttribute("lang") || "ar";
    }
    function T(key) {
        var lang = curLang();
        if (UI[key] && UI[key][lang]) return UI[key][lang];
        return tr(lang, key);
    }
    function entryText(obj) {
        var lang = curLang();
        if (lang === "ar" && obj.description_ar) return obj.description_ar;
        return tr(lang, obj.description || "");
    }
    var THEME_KEY = "dsx-theme";
    function applyTheme(mode) {
        root.setAttribute("data-theme", mode === "light" ? "light" : "dark");
        var btn = document.getElementById("themeToggle");
        if (btn) btn.setAttribute("aria-pressed", mode === "light" ? "true" : "false");
    }
    var savedTheme = null;
    try {
        savedTheme = localStorage.getItem(THEME_KEY);
    } catch (e) {}
    applyTheme(savedTheme || "dark");
    var LANG_KEY = "dsx-lang";
    var THEME_COUNT_FMT = {
        en: "Showing {n} of {m} names in the catalogue",
        ar: "معروض {n} من {m} اسمًا في الفهرس",
        fr: "Affichage de {n} sur {m} noms du catalogue",
        es: "Mostrando {n} de {m} nombres del catálogo",
        de: "{n} von {m} Namen im Katalog werden angezeigt"
    };
    var COUNT_FMT = {
        en: "Showing {n} of {m}",
        ar: "معروض {n} من {m}",
        fr: "Affichage de {n} sur {m}",
        es: "Mostrando {n} de {m}",
        de: "{n} von {m} werden angezeigt"
    };
    var AR_TEXT = /[\u0600-\u06FF]/;
    var LAT_RUN = /[A-Za-z0-9][A-Za-z0-9~._+'&#\/:@()-]*(?:[ \u00A0][A-Za-z0-9][A-Za-z0-9~._+'&#\/:@()-]*)*/g;
    function isolateLatinText(str) {
        return str.replace(LAT_RUN, function(m) {
            if (!/[A-Za-z]/.test(m)) return m;
            var trail = "";
            while (/[.,;:]$/.test(m)) {
                trail = m.slice(-1) + trail;
                m = m.slice(0, -1);
            }
            if (!/[A-Za-z]/.test(m)) return m + trail;
            if (trail === "." && m.indexOf(".") !== -1) {
                m += ".";
                trail = "";
            }
            var unit = '<bdi dir="ltr">' + m + "</bdi>" + trail;
            if (m.length + trail.length <= 30) return '<span class="nw">' + unit + "</span>";
            return unit;
        });
    }
    function isolateLatin(str) {
        if (typeof str !== "string" || !AR_TEXT.test(str)) return str;
        if (str.indexOf("<") === -1) return isolateLatinText(str);
        var parts = str.split(/(<[^>]*>)/);
        for (var i = 0; i < parts.length; i++) {
            if (parts[i].charAt(0) !== "<") parts[i] = isolateLatinText(parts[i]);
        }
        return parts.join("");
    }
    var originalText = new WeakMap;
    var originalAttrs = new WeakMap;
    function swapText(lang) {
        var table = dict(lang);
        var nodes = document.querySelectorAll(".i18n");
        for (var i = 0; i < nodes.length; i++) {
            var el = nodes[i];
            var en = el.getAttribute("data-en") || "";
            if (!originalText.has(el)) originalText.set(el, el.innerHTML);
            if (lang === "en") {
                el.innerHTML = originalText.get(el);
                continue;
            }
            var tr2 = table[en];
            if (tr2 === undefined) {
                el.innerHTML = originalText.get(el);
            } else {
                var out = lang === "ar" ? isolateLatin(tr2) : tr2;
                if (out === tr2 && tr2.indexOf("<") === -1) {
                    el.textContent = tr2;
                } else {
                    el.innerHTML = out;
                }
            }
        }
        var attrNames = [ "placeholder", "title", "aria-label", "alt" ];
        for (var a = 0; a < attrNames.length; a++) {
            var name = attrNames[a];
            var els = document.querySelectorAll("[" + name + "]");
            for (var j = 0; j < els.length; j++) {
                var node = els[j];
                var store = originalAttrs.get(node) || {};
                var current = node.getAttribute(name);
                if (store[name] === undefined) {
                    if (lang === "en" && table[current] === undefined) continue;
                    store[name] = current;
                    originalAttrs.set(node, store);
                }
                node.setAttribute(name, lang === "en" ? store[name] : table[store[name]] || store[name]);
            }
        }
    }
    var pageRevealed = false;
    function revealPage() {
        if (pageRevealed) return;
        pageRevealed = true;
        if (root.className.indexOf("lang-pending") !== -1) {
            root.className = root.className.replace(/\s*lang-pending\b/, "");
        }
        if (root.classList) root.classList.remove("lang-pending");
        root.style.backgroundColor = "";
        window.__dsxLangAt = window.performance && window.performance.now ? window.performance.now() : 0;
    }
    function revealWhenReady() {
        var done = false;
        var finish = function() {
            if (done) return;
            done = true;
            revealPage();
        };
        setTimeout(finish, 2500);
        if (!document.fonts || !document.fonts.load) {
            finish();
            return;
        }
        var sample = "محادثة عربية";
        var faces = [ "400 1em 'Readex Pro'", "500 1em 'Readex Pro'", "600 1em 'Readex Pro'", "700 1em 'Readex Pro'" ];
        var jobs = [];
        for (var i = 0; i < faces.length; i++) {
            try {
                jobs.push(document.fonts.load(faces[i], sample));
            } catch (e) {}
        }
        Promise.all(jobs).then(function() {
            return document.fonts.ready;
        }).then(finish, finish);
    }
    function applyLang(lang, persist) {
        if (LANGS.indexOf(lang) === -1) lang = "ar";
        if (lang !== "en" && !hasDict(lang)) {
            if (langFailed[lang]) return;
            if (!langLoading[lang]) {
                loadDict(lang, function(ok) {
                    if (ok) {
                        applyLang(lang, persist);
                    } else {
                        langFailed[lang] = true;
                        showLangFailure(lang);
                    }
                });
            }
            return;
        }
        var rtl = lang === "ar";
        root.setAttribute("lang", lang);
        root.setAttribute("dir", rtl ? "rtl" : "ltr");
        swapText(lang);
        if (!root.getAttribute("data-title-en")) {
            root.setAttribute("data-title-en", document.title);
            var md = document.querySelector('meta[name="description"]');
            root.setAttribute("data-desc-en", md ? md.getAttribute("content") : "");
        }
        var t = root.getAttribute("data-title-" + lang) || root.getAttribute("data-title-en");
        var d = root.getAttribute("data-desc-" + lang) || root.getAttribute("data-desc-en");
        if (t) document.title = t;
        var desc = document.querySelector('meta[name="description"]');
        if (desc) desc.setAttribute("content", d || "");
        var code = {
            "pt-BR": "PT",
            "zh-CN": "ZH"
        }[lang] || lang.toUpperCase();
        var btn = document.getElementById("langToggle");
        if (btn) {
            btn.setAttribute("aria-label", code);
            btn.setAttribute("aria-expanded", "false");
        }
        var codeEl = document.getElementById("langCode");
        if (codeEl) codeEl.textContent = code;
        var lm = document.getElementById("langMenu");
        if (lm) {
            lm.hidden = true;
            var opts = lm.querySelectorAll(".lang-opt");
            for (var oi = 0; oi < opts.length; oi++) {
                opts[oi].setAttribute("aria-selected", opts[oi].getAttribute("data-lang") === lang ? "true" : "false");
            }
        }
        if (persist) {
            try {
                localStorage.setItem(LANG_KEY, lang);
            } catch (e) {}
        }
        try {
            var path = location.pathname;
            var arUrl = /-ar\.html$/.test(path);
            if (lang === "ar" && !arUrl && /\.html$/.test(path)) {
                history.replaceState(null, "", path.replace(/\.html$/, "-ar.html") + location.search + location.hash);
            } else if (lang !== "ar" && arUrl) {
                history.replaceState(null, "", path.replace(/-ar\.html$/, ".html") + location.search + location.hash);
            }
        } catch (e) {}
        document.dispatchEvent(new CustomEvent("dsx:lang", {
            detail: {
                lang: lang
            }
        }));
        if (lang === "en") {
            revealPage();
        } else {
            revealWhenReady();
        }
    }
    var savedLang = null;
    try {
        savedLang = localStorage.getItem(LANG_KEY);
    } catch (e) {}
    var navToggle = document.getElementById("navToggle");
    var nav = document.getElementById("primaryNav");
    if (navToggle && nav) {
        navToggle.addEventListener("click", function() {
            var open = nav.classList.toggle("open");
            navToggle.setAttribute("aria-expanded", open ? "true" : "false");
        });
    }
    var morePairs = [];
    var moreBtns = document.querySelectorAll(".nav-more-btn");
    for (var mi = 0; mi < moreBtns.length; mi++) {
        (function(btn) {
            var menu = btn.parentNode.querySelector(".nav-more-menu");
            if (!menu) return;
            morePairs.push({
                btn: btn,
                menu: menu
            });
            btn.addEventListener("click", function(e) {
                e.stopPropagation();
                var open = menu.classList.toggle("open");
                btn.setAttribute("aria-expanded", open ? "true" : "false");
            });
        })(moreBtns[mi]);
    }
    if (morePairs.length) {
        document.addEventListener("click", function() {
            for (var pi = 0; pi < morePairs.length; pi++) {
                morePairs[pi].menu.classList.remove("open");
                morePairs[pi].btn.setAttribute("aria-expanded", "false");
            }
        });
    }
    var themeToggle = document.getElementById("themeToggle");
    if (themeToggle) {
        themeToggle.addEventListener("click", function() {
            var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
            applyTheme(next);
            try {
                localStorage.setItem(THEME_KEY, next);
            } catch (e) {}
        });
    }
    var langSwitch = document.getElementById("langSwitch");
    var langToggle = document.getElementById("langToggle");
    var langMenu = document.getElementById("langMenu");
    function closeLangMenu() {
        if (!langMenu) return;
        langMenu.hidden = true;
        if (langToggle) langToggle.setAttribute("aria-expanded", "false");
    }
    if (langToggle && langMenu) {
        langToggle.addEventListener("click", function(e) {
            e.stopPropagation();
            var open = langMenu.hidden;
            langMenu.hidden = !open;
            langToggle.setAttribute("aria-expanded", open ? "true" : "false");
        });
        langMenu.addEventListener("click", function(e) {
            var opt = e.target.closest ? e.target.closest(".lang-opt") : null;
            if (!opt) return;
            applyLang(opt.getAttribute("data-lang"), true);
            closeLangMenu();
        });
        document.addEventListener("click", function(e) {
            if (!langMenu.hidden && langSwitch && !langSwitch.contains(e.target)) closeLangMenu();
        });
        document.addEventListener("keydown", function(e) {
            if (e.key === "Escape" && !langMenu.hidden) {
                closeLangMenu();
                langToggle.focus();
            }
        });
    }
    var overlay = document.getElementById("searchOverlay");
    var input = document.getElementById("searchInput");
    var results = document.getElementById("searchResults");
    var openBtn = document.getElementById("searchOpen");
    var closeBtn = document.getElementById("searchClose");
    function index() {
        var items = DATA.pages.slice();
        DATA.skins.forEach(function(s) {
            items.push({
                type: "Skin",
                title: s.name,
                url: "skins.html?q=" + encodeURIComponent(s.name),
                text: [ s.palette, s.shape, s.target ].join(" ")
            });
        });
        DATA.themes.forEach(function(t) {
            items.push({
                type: "Theme",
                title: t.name,
                url: "themes.html?q=" + encodeURIComponent(t.name),
                text: t.note || ""
            });
        });
        DATA.plugins.forEach(function(p) {
            items.push({
                type: "Plugin",
                title: p.name,
                url: "plugins.html?q=" + encodeURIComponent(p.name),
                text: p.description || ""
            });
        });
        return items;
    }
    var INDEX = null;
    function runSearch(q) {
        if (!results) return;
        var query = q.trim().toLowerCase();
        if (!query) {
            results.innerHTML = "";
            return;
        }
        if (!INDEX) INDEX = index();
        var words = query.split(/\s+/);
        var hits = [];
        for (var i = 0; i < INDEX.length && hits.length < 24; i++) {
            var item = INDEX[i];
            var hay = (item.title + " " + (item.text || "") + " " + (item.type || "")).toLowerCase();
            var ok = true;
            for (var w = 0; w < words.length; w++) {
                if (hay.indexOf(words[w]) === -1) {
                    ok = false;
                    break;
                }
            }
            if (ok) hits.push(item);
        }
        if (!hits.length) {
            results.innerHTML = '<p class="sr-empty">' + T("No matching results.") + "</p>";
            return;
        }
        var lang = curLang();
        results.innerHTML = hits.map(function(h) {
            var t = h["title_" + lang] || h.title;
            var ty = T(h.type);
            return '<a class="sr-item" href="' + h.url + '"><span class="sr-type">' + ty + '</span><div class="sr-title">' + String(t).replace(/</g, "&lt;") + "</div></a>";
        }).join("");
    }
    function openSearch() {
        if (!overlay) return;
        overlay.hidden = false;
        if (input) {
            input.value = "";
            input.focus();
        }
        runSearch("");
    }
    function closeSearch() {
        if (overlay) overlay.hidden = true;
    }
    if (openBtn) openBtn.addEventListener("click", openSearch);
    if (closeBtn) closeBtn.addEventListener("click", closeSearch);
    if (overlay) overlay.addEventListener("click", function(e) {
        if (e.target === overlay) closeSearch();
    });
    if (input) input.addEventListener("input", function() {
        runSearch(input.value);
    });
    document.addEventListener("keydown", function(e) {
        if (e.key === "Escape") closeSearch();
        if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
            e.preventDefault();
            openSearch();
        }
    });
    function el(tag, cls, text) {
        var n = document.createElement(tag);
        if (cls) n.className = cls;
        if (text !== undefined) n.textContent = text;
        return n;
    }
    function fontStack(name) {
        var n = (name || "").toLowerCase();
        if (n.indexOf("mono") > -1) return 'ui-monospace, "SFMono-Regular", Menlo, monospace';
        if (n.indexOf("serif") > -1 || n.indexOf("georgia") > -1 || n.indexOf("times") > -1) return 'Georgia, "Times New Roman", serif';
        return "inherit";
    }
    function previewBox(bg, surface, border, accent, accent2, text, params) {
        params = params || {};
        var radius = typeof params.radius === "number" ? params.radius : 10;
        var pad = typeof params.pad === "number" ? params.pad : 14;
        var bw = typeof params.borderWidth === "number" ? params.borderWidth : 1;
        var blur = typeof params.shadowBlur === "number" ? params.shadowBlur : 0;
        var titleSize = typeof params.titleSize === "number" ? params.titleSize : 24;
        var chipR = typeof params.chipRadius === "number" ? params.chipRadius : 6;
        var wrap = el("div", "preview");
        var style = params.bgStyle || "solid";
        if (style === "gradient") wrap.style.background = "linear-gradient(150deg, " + bg + ", " + surface + ")"; else if (style === "radial") wrap.style.background = "radial-gradient(circle at 26% 18%, " + surface + ", " + bg + " 78%)"; else wrap.style.background = bg;
        var card = el("div", "preview-card");
        card.style.background = surface;
        card.style.border = bw > 0 ? Math.max(1, Math.min(bw, 2)) + "px solid " + border : "none";
        card.style.borderRadius = Math.min(radius * .5, 14) + "px";
        card.style.padding = Math.max(5, Math.min(pad * .5, 12)) + "px";
        card.style.gap = Math.max(3, Math.min(pad * .28, 7)) + "px";
        card.style.boxShadow = blur > 0 ? "0 0 " + Math.min(blur * .55, 16) + "px rgba(0,0,0,0.55)" : "none";
        var title = el("div", "preview-title", "Aa");
        title.style.color = text;
        title.style.fontFamily = fontStack(params.font);
        title.style.fontSize = Math.max(8, Math.min(titleSize * .42, 12)) + "px";
        title.style.letterSpacing = params.uppercaseTitles ? "0.12em" : "0";
        title.style.textTransform = params.uppercaseTitles ? "uppercase" : "none";
        card.appendChild(title);
        var bar = el("div", "preview-bar");
        bar.style.background = text;
        bar.style.borderRadius = Math.min(radius * .4, 5) + "px";
        card.appendChild(bar);
        var dots = el("div", "preview-dots");
        [ accent, accent2 ].forEach(function(c) {
            var d = el("div", "preview-dot");
            d.style.background = c;
            d.style.borderRadius = Math.min(chipR * .45, 9) + "px";
            d.style.height = Math.max(7, Math.min(pad * .55, 11)) + "px";
            dots.appendChild(d);
        });
        card.appendChild(dots);
        wrap.appendChild(card);
        return wrap;
    }
    function mockDesktop(entry, opts) {
        var m = el("div", "mock mock--off");
        m.style.display = "none";
        return m;
    }
    function skinCard(skin) {
        var card = el("a", "skin");
        card.href = "skins/" + skin.id + ".html";
        var c = skin.colors || [];
        card.appendChild(mockDesktop(skin));
        var body = el("div", "skin-body");
        body.appendChild(el("div", "skin-name", skin.name));
        var meta = el("div", "skin-meta");
        meta.appendChild(el("span", "chip", T(skin.target || "")));
        meta.appendChild(el("span", null, skin.palette));
        meta.appendChild(el("span", null, skin.shape));
        body.appendChild(meta);
        var sdesc = entryText(skin);
        if (sdesc) body.appendChild(el("p", "skin-desc", sdesc));
        var foot = el("div", "skin-foot");
        foot.appendChild(el("span", null, skin.author || ""));
        foot.appendChild(el("span", null, skin.kind === "component" ? T("one element") : T("whole interface")));
        body.appendChild(foot);
        card.appendChild(body);
        return card;
    }
    function setupLibrary(config) {
        var grid = document.getElementById(config.grid);
        if (!grid) return;
        var searchEl = document.getElementById(config.search);
        var selects = (config.filters || []).map(function(f) {
            return document.getElementById(f);
        }).filter(Boolean);
        var countEl = document.getElementById(config.count);
        var emptyEl = document.getElementById(config.empty);
        var items = DATA[config.source] || [];
        var params = new URLSearchParams(location.search);
        if (searchEl && params.get("q")) searchEl.value = params.get("q");
        function render() {
            var q = (searchEl && searchEl.value || "").trim().toLowerCase();
            var active = selects.map(function(s) {
                return s.value;
            });
            var shown = items.filter(function(item) {
                var hay = JSON.stringify(item).toLowerCase();
                if (q && hay.indexOf(q) === -1) return false;
                for (var i = 0; i < selects.length; i++) {
                    if (active[i] && String(item[selects[i].dataset.key]).toLowerCase() !== active[i].toLowerCase()) return false;
                }
                return true;
            });
            grid.innerHTML = "";
            shown.slice(0, config.limit || 600).forEach(function(item) {
                grid.appendChild(config.card(item));
            });
            if (countEl) {
                var fmt = COUNT_FMT[root.getAttribute("lang")] || COUNT_FMT.en;
                countEl.textContent = fmt.replace("{n}", shown.length).replace("{m}", items.length);
                countEl.hidden = false;
            }
            if (emptyEl) emptyEl.hidden = shown.length > 0;
            if (searchEl) {
                var url = new URL(location.href);
                if (q) url.searchParams.set("q", q); else url.searchParams.delete("q");
                history.replaceState(null, "", url);
            }
        }
        if (searchEl) searchEl.addEventListener("input", render);
        selects.forEach(function(s) {
            s.addEventListener("change", render);
        });
        document.addEventListener("dsx:lang", render);
        render();
    }
    function fillSelect(id, values, useDict) {
        var sel = document.getElementById(id);
        if (!sel) return;
        function label(v) {
            return useDict ? T(v) : v;
        }
        values.forEach(function(v) {
            var opt = document.createElement("option");
            opt.value = v;
            opt.textContent = label(v);
            sel.appendChild(opt);
        });
        document.addEventListener("dsx:lang", function() {
            for (var i = 0; i < sel.options.length; i++) {
                sel.options[i].textContent = label(sel.options[i].value);
            }
        });
    }
    document.querySelectorAll("[data-tabs]").forEach(function(group) {
        var buttons = group.querySelectorAll(".tab");
        var panels = group.querySelectorAll("[data-panel]");
        if (!panels.length) panels = document.querySelectorAll("[data-panel]");
        buttons.forEach(function(btn) {
            btn.addEventListener("click", function() {
                buttons.forEach(function(b) {
                    b.setAttribute("aria-selected", b === btn ? "true" : "false");
                });
                var target = btn.getAttribute("data-target");
                panels.forEach(function(p) {
                    p.hidden = p.getAttribute("data-panel") !== target;
                });
            });
        });
    });
    function boot() {
        var params = new URLSearchParams(location.search);
        var pTheme = params.get("theme");
        if (pTheme === "light" || pTheme === "dark") applyTheme(pTheme);
        var pLang = params.get("lang");
        var initLang;
        if (LANGS.indexOf(pLang) > -1) {
            initLang = pLang;
        } else if (savedLang && LANGS.indexOf(savedLang) > -1) {
            initLang = savedLang;
        } else {
            initLang = "ar";
        }
        if (initLang !== "en" && !hasDict(initLang)) {
            langFailed[initLang] = true;
            showLangFailure(initLang);
            return;
        }
        applyLang(initLang, false);
        if (DATA.pluginPermissions) fillSelect("filterPermission", DATA.pluginPermissions);
        (function() {
            var grid = document.getElementById("skinGrid");
            if (!grid) return;
            var cards = Array.prototype.slice.call(grid.querySelectorAll(".skin"));
            var input = document.getElementById("skinSearch");
            var countEl = document.getElementById("skinCount");
            var emptyEl = document.getElementById("skinEmpty");
            var total = cards.length;
            var run = function() {
                var q = (input && input.value ? input.value : "").trim().toLowerCase();
                var shown = 0;
                cards.forEach(function(card) {
                    var en = (card.getAttribute("data-en") || "").toLowerCase();
                    var ar = card.getAttribute("data-ar") || "";
                    var hit = !q || en.indexOf(q) > -1 || ar.indexOf(q) > -1;
                    card.hidden = !hit;
                    if (hit) shown++;
                });
                if (countEl) {
                    countEl.textContent = (COUNT_FMT[curLang()] || COUNT_FMT.en).replace("{n}", shown).replace("{m}", total);
                    countEl.hidden = false;
                }
                if (emptyEl) emptyEl.hidden = shown !== 0;
            };
            if (input) input.addEventListener("input", run);
            run();
        })();
        setupLibrary({
            grid: "pluginGrid",
            search: "pluginSearch",
            filters: [ "filterPermission" ],
            count: "pluginCount",
            empty: "pluginEmpty",
            source: "plugins",
            card: function(p) {
                var card = el("article", "card");
                card.appendChild(el("h3", null, p.name));
                var badge = el("span", "badge " + (p.bundled ? "badge-live" : "badge-none"), p.bundled ? T("Bundled") : T("Third party"));
                card.appendChild(badge);
                card.appendChild(el("p", null, entryText(p)));
                var meta = el("div", "skin-meta");
                meta.appendChild(el("span", null, "v" + (p.version || "—")));
                (p.permissions || []).forEach(function(perm) {
                    var pl = root.getAttribute("lang") === "ar" ? (p.permissions_ar || {})[perm] : null;
                    meta.appendChild(el("span", "chip", pl || perm));
                });
                card.appendChild(meta);
                return card;
            }
        });
        setupLibrary({
            grid: "themeGrid",
            search: "themeSearch",
            filters: [],
            count: "themeCount",
            empty: "themeEmpty",
            source: "themes",
            card: function(t) {
                var card = el("a", "skin");
                card.href = "themes/" + t.id + ".html";
                card.appendChild(mockDesktop(t));
                var body = el("div", "skin-body");
                body.appendChild(el("div", "skin-name", t.name));
                var meta = el("div", "skin-meta");
                meta.appendChild(el("span", "chip", t.dark ? T("dark") : T("light")));
                meta.appendChild(el("span", null, T("built in")));
                body.appendChild(meta);
                var tdesc = entryText(t);
                if (tdesc) body.appendChild(el("p", "skin-desc", tdesc));
                card.appendChild(body);
                return card;
            }
        });
        var cat = document.getElementById("themeCatalog");
        if (cat) {
            var catRows = Array.prototype.slice.call(cat.querySelectorAll(".tc-row"));
            var catInput = document.getElementById("themeSearch");
            var catCount = document.getElementById("themeCount");
            var catEmpty = document.getElementById("themeEmpty");
            var catTotal = catRows.length;
            var catFilter = function() {
                var q = (catInput && catInput.value ? catInput.value : "").trim().toLowerCase();
                var shown = 0;
                catRows.forEach(function(row) {
                    var en = (row.getAttribute("data-en") || "").toLowerCase();
                    var ar = row.getAttribute("data-ar") || "";
                    var hit = !q || en.indexOf(q) > -1 || ar.indexOf(q) > -1;
                    row.hidden = !hit;
                    if (hit) shown++;
                });
                if (catCount) {
                    catCount.textContent = (THEME_COUNT_FMT[curLang()] || THEME_COUNT_FMT.en).replace("{n}", shown).replace("{m}", catTotal);
                    catCount.hidden = false;
                }
                if (catEmpty) catEmpty.hidden = shown !== 0;
            };
            if (catInput) catInput.addEventListener("input", catFilter);
            catFilter();
            var panel = document.getElementById("themePanel");
            if (panel) {
                var byNumber = {};
                (DATA.themeCatalog || []).forEach(function(t) {
                    byNumber[String(t.n)] = t;
                });
                var pad = function(n) {
                    return ("00" + n).slice(-3);
                };
                var openTheme = function(n) {
                    var t = byNumber[String(n)];
                    if (!t) return;
                    var num = document.getElementById("themePanelNum");
                    var title = document.getElementById("themePanelTitle");
                    if (num) num.textContent = pad(t.n);
                    if (title) title.textContent = t.en || "";
                    var arEl = document.getElementById("themePanelAr");
                    if (arEl) {
                        arEl.textContent = t.ar || "";
                        arEl.hidden = !t.ar;
                    }
                    var fig = document.getElementById("themePanelFigure");
                    var img = document.getElementById("themePanelImg");
                    if (t.shot) {
                        img.src = "assets/img/themes/" + t.shot;
                        img.alt = (t.en || "") + " theme on the desktop";
                        fig.hidden = false;
                    } else {
                        img.removeAttribute("src");
                        fig.hidden = true;
                    }
                    var desc = document.getElementById("themePanelDesc");
                    desc.innerHTML = "";
                    [ [ "en", t.en_desc ], [ "ar", t.ar_desc ] ].forEach(function(pair) {
                        if (!pair[1]) return;
                        var p = document.createElement("p");
                        p.textContent = pair[1];
                        if (pair[0] === "ar") {
                            p.setAttribute("lang", "ar");
                            p.setAttribute("dir", "rtl");
                        }
                        desc.appendChild(p);
                    });
                    var catRow = document.getElementById("themePanelCatRow");
                    var catVal = document.getElementById("themePanelCat");
                    if (catVal) catVal.textContent = t.category || "";
                    if (catRow) catRow.hidden = !t.category;
                    var accRow = document.getElementById("themePanelAccRow");
                    var acc = document.getElementById("themePanelAcc");
                    acc.innerHTML = "";
                    (t.accents || []).forEach(function(hex) {
                        var item = el("span", "theme-swatch-item");
                        var sw = el("span", "theme-swatch");
                        sw.style.background = hex;
                        item.appendChild(sw);
                        item.appendChild(el("span", "theme-swatch-hex", hex));
                        acc.appendChild(item);
                    });
                    if (accRow) accRow.hidden = !(t.accents && t.accents.length);
                    if (!panel.open) panel.showModal();
                };
                cat.addEventListener("click", function(e) {
                    var btn = e.target.closest ? e.target.closest(".tc-open") : null;
                    if (!btn) return;
                    openTheme(btn.parentNode.getAttribute("data-n"));
                });
                var closeBtn = document.getElementById("themePanelClose");
                if (closeBtn) closeBtn.addEventListener("click", function() {
                    panel.close();
                });
                panel.addEventListener("click", function(e) {
                    if (e.target === panel) panel.close();
                });
            }
        }
        var featured = document.getElementById("featuredThemes");
        if (featured) {
            var ar = root.getAttribute("lang") === "ar";
            DATA.themes.slice(0, 4).forEach(function(t) {
                var card = el("div", "card card--theme");
                card.appendChild(mockDesktop(t, {
                    height: 110
                }));
                card.appendChild(el("h3", null, t.name));
                var note = ar ? t.note_ar || t.note : t.note;
                if (note) card.appendChild(el("p", null, note));
                featured.appendChild(card);
            });
            document.addEventListener("dsx:lang", function() {});
        }
    }
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", boot);
    } else {
        boot();
    }
})();

(function() {
    "use strict";
    var FILE_RE = /\.(zip|appimage|deb|rpm|exe|msi|cmd|bat|sh|run|tar\.gz|tgz|7z|rar|dmg|pkg|jar)(\?|#|$)/i;
    function keepsNativeMenu(el) {
        return !!(el && el.closest && el.closest('input, textarea, select, [contenteditable="true"], [contenteditable=""], [contenteditable="plaintext-only"]'));
    }
    function isDownload(el) {
        if (!el || !el.closest) return false;
        if (el.closest("[data-download], .dl-download, .dl-item, .installer-card")) return true;
        var a = el.closest("a[href]");
        if (!a) return false;
        if (a.hasAttribute("download") || a.hasAttribute("data-download")) return true;
        var href = a.getAttribute("href") || "";
        if (FILE_RE.test(href)) return true;
        return /^(https?:)?\/\/([a-z0-9-]+\.)*downloads?\./i.test(href);
    }
    document.addEventListener("contextmenu", function(e) {
        if (keepsNativeMenu(e.target) || isDownload(e.target)) return;
        e.preventDefault();
    }, true);
    document.addEventListener("dragstart", function(e) {
        if (!keepsNativeMenu(e.target)) e.preventDefault();
    }, true);
    document.addEventListener("selectstart", function(e) {
        if (!keepsNativeMenu(e.target)) e.preventDefault();
    }, true);
})();

(function() {
    "use strict";
    var btn = document.getElementById("copyInstaller");
    if (!btn) return;
    var box = document.getElementById("copyInstallerStatus");
    var okMsg = box ? box.querySelector(".copy-ok") : null;
    var failMsg = box ? box.querySelector(".copy-fail") : null;
    function show(el) {
        if (!box) return;
        box.hidden = false;
        if (okMsg) okMsg.hidden = el !== okMsg;
        if (failMsg) failMsg.hidden = el !== failMsg;
    }
    function getText(url) {
        return fetch(url, {
            cache: "no-store",
            credentials: "omit",
            mode: "cors"
        }).then(function(r) {
            if (!r.ok) throw new Error("status " + r.status);
            return r.text();
        });
    }
    btn.addEventListener("click", function() {
        btn.disabled = true;
        var remote = btn.getAttribute("data-remote");
        var local = btn.getAttribute("data-src");
        getText(remote).catch(function() {
            return getText(local);
        }).then(function(text) {
            window.__dsxCopiedBytes = text.length;
            if (!navigator.clipboard || !navigator.clipboard.writeText) throw new Error("no clipboard");
            return navigator.clipboard.writeText(text);
        }).then(function() {
            show(okMsg);
            if (window.DSXRpc) {
                window.DSXRpc("dsx_track_copy", {
                    p_script: "installer.cmd"
                }).catch(function() {});
            }
        }).catch(function() {
            show(failMsg);
        }).then(function() {
            btn.disabled = false;
        });
    });
})();

(function() {
    "use strict";
    if (!window.DSXRpc) return;
    var path = (location.pathname || "/").replace(/\/+$/, "");
    if (!path) path = "/";
    var lang = (document.documentElement.getAttribute("lang") || "en").slice(0, 2);
    window.DSXRpc("dsx_track_visit", {
        p_path: path,
        p_lang: lang
    }).catch(function() {});
    document.addEventListener("click", function(e) {
        var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
        if (!a) return;
        var href = a.getAttribute("href") || "";
        if (!/\.(zip|appimage|deb|exe|cmd|sh|tar\.gz|tgz|7z)(\?|#|$)/i.test(href)) return;
        var name = href.split("/").pop().split("?")[0].split("#")[0];
        if (!name) return;
        window.DSXRpc("dsx_track_download", {
            p_file: name
        }).catch(function() {});
    }, true);
})();

(function() {
    function fallback(text, done) {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.top = "-1000px";
        document.body.appendChild(ta);
        ta.select();
        try {
            document.execCommand("copy");
            done();
        } catch (e) {}
        document.body.removeChild(ta);
    }
    document.addEventListener("click", function(e) {
        var b = e.target.closest ? e.target.closest(".sha-copy") : null;
        if (!b) return;
        var value = b.getAttribute("data-sha") || "";
        if (!value) return;
        var done = function() {
            b.classList.add("is-copied");
            setTimeout(function() {
                b.classList.remove("is-copied");
            }, 1600);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(value).then(done, function() {
                fallback(value, done);
            });
        } else {
            fallback(value, done);
        }
    });
})();