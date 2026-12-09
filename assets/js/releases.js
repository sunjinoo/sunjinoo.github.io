(function() {
    "use strict";
    var box = document.getElementById("releaseList");
    var section = document.getElementById("releaseHistory");
    if (!box || !section) return;
    var ar = (document.documentElement.getAttribute("lang") || "en").slice(0, 2) === "ar";
    function fmtDate(d) {
        try {
            return new Date(d).toLocaleDateString(ar ? "ar-EG" : "en-GB", {
                year: "numeric",
                month: "long",
                day: "numeric"
            });
        } catch (e) {
            return d;
        }
    }
    function bytes(n) {
        if (n === null || n === undefined) return "";
        var b = Number(n);
        if (!b) return "";
        var units = [ "bytes", "KB", "MB", "GB" ];
        var i = 0;
        while (b >= 1024 && i < units.length - 1) {
            b = b / 1024;
            i++;
        }
        return (i === 0 ? b : b.toFixed(1)) + " " + units[i];
    }
    function el(tag, cls, text) {
        var n = document.createElement(tag);
        if (cls) n.className = cls;
        if (text !== undefined && text !== null) n.textContent = text;
        return n;
    }
    function render(rows) {
        if (!rows || !rows.length) {
            section.hidden = true;
            return;
        }
        box.innerHTML = "";
        rows.forEach(function(r, i) {
            var card = el("article", "card release-card");
            var head = el("div", "release-head");
            head.appendChild(el("h3", null, r.version));
            head.appendChild(el("span", "badge " + (i === 0 ? "badge-live" : "badge-none"), i === 0 ? ar ? "الحالي" : "Current" : ar ? "سابق" : "Previous"));
            card.appendChild(head);
            card.appendChild(el("p", "release-date", fmtDate(r.released_on || r.created_at)));
            if (r.notes) card.appendChild(el("p", null, r.notes));
            if (r.url) {
                var a = document.createElement("a");
                a.className = "btn btn-ghost btn-sm";
                a.href = r.url;
                a.rel = "noopener";
                a.textContent = ar ? "نزّل هذا الإصدار" : "Download this version";
                card.appendChild(a);
            }
            var meta = el("div", "skin-meta");
            if (r.size_bytes) meta.appendChild(el("span", null, bytes(r.size_bytes)));
            if (meta.childNodes.length) card.appendChild(meta);
            box.appendChild(card);
        });
        section.hidden = false;
    }
    if (!(window.DSXBackendReady && window.DSXBackendReady())) return;
    var cols = "select=version,notes,url,size_bytes,sha256,released_on,created_at";
    window.DSXSelect("dsx_releases", cols + "&order=sort_order.asc.nullslast,released_on.desc,created_at.desc&limit=50").then(render).catch(function() {
        return window.DSXSelect("dsx_releases", cols + "&order=released_on.desc,created_at.desc&limit=50").then(render).catch(function() {
            section.hidden = true;
        });
    });
})();