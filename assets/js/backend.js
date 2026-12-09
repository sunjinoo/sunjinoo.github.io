window.DSX_BACKEND = {
    url: "https://zkkrqwxrcyyfzbwarcnn.supabase.co",
    anonKey: "sb_publishable_dTP2HkLUoF3-JIuba3zSiQ_17K-I4IV"
};

function dsxHeaders() {
    var b = window.DSX_BACKEND || {};
    return {
        "Content-Type": "application/json",
        apikey: b.anonKey,
        Authorization: "Bearer " + b.anonKey
    };
}

window.DSXRpc = function(name, payload) {
    var b = window.DSX_BACKEND || {};
    if (!b.url) return Promise.reject(new Error("no-backend"));
    return fetch(b.url.replace(/\/+$/, "") + "/rest/v1/rpc/" + name, {
        method: "POST",
        headers: dsxHeaders(),
        body: JSON.stringify(payload || {})
    }).then(function(r) {
        if (!r.ok) {
            return r.text().then(function(t) {
                throw new Error("http " + r.status + " " + t.slice(0, 200));
            });
        }
        return r.json();
    });
};

window.DSXSelect = function(table, query) {
    var b = window.DSX_BACKEND || {};
    if (!b.url) return Promise.reject(new Error("no-backend"));
    return fetch(b.url.replace(/\/+$/, "") + "/rest/v1/" + table + "?" + (query || ""), {
        headers: dsxHeaders()
    }).then(function(r) {
        if (!r.ok) {
            return r.text().then(function(t) {
                throw new Error("http " + r.status + " " + t.slice(0, 200));
            });
        }
        return r.json();
    });
};

window.DSXBackendReady = function() {
    var b = window.DSX_BACKEND || {};
    return !!(b.url && b.anonKey);
};