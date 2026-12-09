(function() {
    var d = document.documentElement;
    var ok = [ "en", "ar", "fr", "es", "de", "pt-BR", "zh-CN" ];
    var lang = "ar";
    try {
        var s = localStorage.getItem("dsx-lang");
        if (s && ok.indexOf(s) > -1) lang = s;
    } catch (e) {}
    var m = location.search.match(/[?&]lang=([A-Za-z-]+)/);
    if (m && ok.indexOf(m[1]) > -1) {
        lang = m[1];
        try {
            localStorage.setItem("dsx-lang", lang);
        } catch (e) {}
    }
    window.__DSX_LANG = lang;
    d.setAttribute("lang", lang);
    d.setAttribute("dir", lang === "ar" ? "rtl" : "ltr");
    if (lang !== "en") {
        d.className = d.className ? d.className + " lang-pending" : "lang-pending";
        d.style.backgroundColor = "#070A14";
        var me = document.currentScript;
        var src = me && me.src ? me.src : "";
        var root = src.replace(/assets\/js\/boot\.js.*$/, "");
        var v = src.indexOf("?") > -1 ? "?" + src.split("?").slice(1).join("?") : "";
        document.write("<scr" + 'ipt src="' + root + "assets/js/i18n-" + lang + ".js" + v + '"></scr' + "ipt>");
    }
})();