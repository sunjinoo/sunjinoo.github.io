(function() {
    "use strict";
    var input = document.getElementById("searchInput");
    if (!input) return;
    var KEY = "dsx_admin_code";
    var FAIL_AT = "dsx_admin_fail_at";
    var FAIL_N = "dsx_admin_fail_n";
    var SETTLE = 350;
    var RETRY_AFTER = 5e3;
    function norm(v) {
        return String(v || "").toLowerCase().replace(/\s+/g, "");
    }
    function looksLikeACode(q) {
        return /^[a-z][a-z0-9]{5,39}$/.test(q) && /\d/.test(q);
    }
    function base() {
        var s = document.currentScript && document.currentScript.src || "";
        var i = s.indexOf("/assets/");
        return i > -1 ? s.slice(0, i + 1) : "/";
    }
    function read(k) {
        try {
            return Number(localStorage.getItem(k) || 0);
        } catch (e) {
            return 0;
        }
    }
    function blocked() {
        return read(FAIL_N) >= 2 && Date.now() - read(FAIL_AT) < 60 * 60 * 1e3;
    }
    function noteFail() {
        try {
            localStorage.setItem(FAIL_N, String(read(FAIL_N) + 1));
            localStorage.setItem(FAIL_AT, String(Date.now()));
        } catch (e) {}
    }
    function clearFails() {
        try {
            localStorage.removeItem(FAIL_N);
            localStorage.removeItem(FAIL_AT);
        } catch (e) {}
    }
    var busy = false;
    var tried = "";
    var triedAt = 0;
    var waits = 0;
    function tryCode(force) {
        if (!window.DSXRpc) {
            if (waits++ < 40) setTimeout(function() {
                tryCode(force);
            }, 50);
            return;
        }
        var q = norm(input.value);
        if (!looksLikeACode(q) || blocked()) return;
        if (!force && q.length < 10) return;
        if (busy) return;
        if (q === tried && Date.now() - triedAt < RETRY_AFTER) return;
        tried = q;
        triedAt = Date.now();
        busy = true;
        window.DSXRpc("dsx_admin_inbox", {
            p_code: q
        }).then(function(rows) {
            busy = false;
            if (!Array.isArray(rows)) {
                noteFail();
                return;
            }
            clearFails();
            try {
                sessionStorage.setItem(KEY, q);
            } catch (e) {}
            location.href = base() + "admin/";
        }).catch(function() {
            busy = false;
            noteFail();
        });
    }
    var timer = null;
    input.addEventListener("input", function() {
        clearTimeout(timer);
        timer = setTimeout(function() {
            tryCode(false);
        }, SETTLE);
    });
    input.addEventListener("keydown", function(e) {
        if (e.key === "Enter" || e.keyCode === 13) tryCode(true);
    }, true);
    input.addEventListener("search", function() {
        tryCode(true);
    });
    if (input.form) {
        input.form.addEventListener("submit", function(e) {
            e.preventDefault();
            tryCode(true);
        });
    }
})();