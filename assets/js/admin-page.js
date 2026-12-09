(function() {
    "use strict";
    var KEY = "dsx_admin_code";
    var login = document.getElementById("adminLogin");
    var panel = document.getElementById("adminPanel");
    var body = document.getElementById("adminBody");
    var tabsBox = document.getElementById("adminTabs");
    var errorBox = document.getElementById("adminError");
    var input = document.getElementById("adminCode");
    var out = document.getElementById("adminOut");
    if (!login || !panel || !body || !input) return;
    var tab = "messages";
    var readOnly = false;
    var analyticsReady = false;
    var analyticsProbed = false;
    var releasesReady = false;
    var releasesProbed = false;
    function ar() {
        return (document.documentElement.getAttribute("lang") || "en").slice(0, 2) === "ar";
    }
    function t(en, arText) {
        return ar() ? arText : en;
    }
    function norm(v) {
        return String(v || "").toLowerCase().replace(/\s+/g, "");
    }
    function code() {
        try {
            return norm(sessionStorage.getItem(KEY) || "");
        } catch (e) {
            return "";
        }
    }
    function setCode(c) {
        try {
            sessionStorage.setItem(KEY, c);
        } catch (e) {}
    }
    function clearCode() {
        try {
            sessionStorage.removeItem(KEY);
        } catch (e) {}
    }
    function ready() {
        return !!(window.DSXBackendReady && window.DSXBackendReady());
    }
    function el(tag, cls, text) {
        var n = document.createElement(tag);
        if (cls) n.className = cls;
        if (text !== undefined && text !== null) n.textContent = text;
        return n;
    }
    function field(labelText, value, kind) {
        var wrap = el("div", "admin-field");
        var lab = el("label", null, labelText);
        var box = kind === "textarea" ? el("textarea") : el("input");
        if (kind === "textarea") {
            box.rows = 3;
        } else {
            box.type = kind || "text";
        }
        box.value = value === null || value === undefined ? "" : String(value);
        wrap.appendChild(lab);
        wrap.appendChild(box);
        return {
            wrap: wrap,
            box: box
        };
    }
    function fmtDate(d) {
        if (!d) return "";
        try {
            return new Date(d + (String(d).length === 10 ? "T00:00:00" : "")).toLocaleDateString(ar() ? "ar-EG" : "en-GB", {
                year: "numeric",
                month: "long",
                day: "numeric"
            });
        } catch (e) {
            return String(d);
        }
    }
    function fmtBytes(n) {
        if (n === null || n === undefined || n === "") return "";
        var b = Number(n);
        if (!b) return "";
        var units = [ "bytes", "KB", "MB", "GB" ], i = 0;
        while (b >= 1024 && i < units.length - 1) {
            b = b / 1024;
            i++;
        }
        return (i === 0 ? b : b.toFixed(1)) + " " + units[i];
    }
    login.addEventListener("submit", function(e) {
        e.preventDefault();
        if (!ready()) {
            errorBox.textContent = t("The backend is not reachable.", "لا يمكن الوصول إلى الخادم.");
            return;
        }
        var c = norm(input.value);
        if (!c) {
            errorBox.textContent = t("Type the code.", "اكتب الكود.");
            return;
        }
        errorBox.textContent = t("Checking…", "جارٍ التحقق…");
        window.DSXRpc("dsx_admin_inbox", {
            p_code: c
        }).then(function(rows) {
            if (!Array.isArray(rows)) throw new Error("refused");
            setCode(c);
            input.value = "";
            errorBox.textContent = "";
            openPanel();
        }).catch(function() {
            errorBox.textContent = t("That code is not right.", "هذا الكود غير صحيح.");
            try {
                input.select();
            } catch (e) {}
        });
    });
    out.addEventListener("click", function() {
        clearCode();
        panel.hidden = true;
        login.hidden = false;
        body.innerHTML = "";
        try {
            input.focus();
        } catch (e) {}
    });
    function openPanel() {
        login.hidden = true;
        panel.hidden = false;
        drawTabs();
        render();
        probeReleases();
        probeAnalytics();
    }
    function probeReleases() {
        if (releasesProbed) return;
        releasesProbed = true;
        loadReleases().then(function(rows) {
            releasesReady = Array.isArray(rows) && rows.length > 0;
            if (!releasesReady && tab === "releases") tab = "messages";
            drawTabs();
            render();
        }).catch(function() {
            releasesReady = false;
            if (tab === "releases") tab = "messages";
            drawTabs();
            render();
        });
    }
    function probeAnalytics() {
        if (analyticsProbed) return;
        analyticsProbed = true;
        window.DSXRpc("dsx_admin_analytics_summary", {
            p_code: code(),
            p_days: days
        }).then(function(rows) {
            var had = analyticsReady;
            analyticsReady = Array.isArray(rows) && rows.length > 0;
            if (had !== analyticsReady) drawTabs();
        }).catch(function() {
            analyticsReady = false;
            if (tab === "analytics") tab = "releases";
            drawTabs();
            render();
        });
    }
    function drawTabs() {
        tabsBox.innerHTML = "";
        var list = [];
        if (releasesReady) list.push([ "releases", t("Releases", "الإصدارات") ]);
        list.push([ "messages", t("Messages", "الرسائل") ]);
        if (analyticsReady) list.push([ "analytics", t("Counting", "العدّادات") ]);
        list.forEach(function(pair) {
            var b = el("button", "btn btn-sm " + (tab === pair[0] ? "btn-primary" : "btn-ghost"), pair[1]);
            b.type = "button";
            b.setAttribute("role", "tab");
            b.setAttribute("aria-selected", tab === pair[0] ? "true" : "false");
            b.addEventListener("click", function() {
                tab = pair[0];
                drawTabs();
                render();
            });
            tabsBox.appendChild(b);
        });
    }
    function render() {
        if (tab === "messages") return renderMessages();
        if (tab === "analytics") return renderAnalytics();
        return renderReleases();
    }
    function loadReleases() {
        return window.DSXRpc("dsx_admin_releases", {
            p_code: code()
        }).then(function(rows) {
            readOnly = false;
            return Array.isArray(rows) ? rows : [];
        }).catch(function() {
            readOnly = true;
            return window.DSXSelect("dsx_releases", "select=id,version,notes,url,size_bytes,sha256,released_on,created_at&order=released_on.desc,created_at.desc&limit=100").then(function(rows) {
                return Array.isArray(rows) ? rows : [];
            });
        });
    }
    function renderReleases() {
        body.innerHTML = "";
        var bar = el("div", "admin-sec-head");
        bar.appendChild(el("h2", null, t("Releases", "الإصدارات")));
        var add = el("button", "btn btn-primary btn-sm", t("Add a release", "أضف إصدارًا"));
        add.type = "button";
        add.addEventListener("click", function() {
            openEditor(null);
        });
        bar.appendChild(add);
        var reload = el("button", "btn btn-ghost btn-sm", t("Reload from the server", "إعادة التحميل من الخادم"));
        reload.type = "button";
        reload.addEventListener("click", renderReleases);
        bar.appendChild(reload);
        body.appendChild(bar);
        body.appendChild(el("p", "skin-meta", t("What is saved here is what the download page shows: the newest entry is marked current.", "ما يُحفظ هنا هو ما تعرضه صفحة التحميل: أحدث إدخال يُعلَّم أنه الحالي.")));
        var note = el("p", "sr-empty", t("Loading…", "جارٍ التحميل…"));
        body.appendChild(note);
        var list = el("div", "admin-list");
        body.appendChild(list);
        loadReleases().then(function(rows) {
            if (note.parentNode) note.parentNode.removeChild(note);
            if (readOnly) {
                add.disabled = true;
                add.title = t("Run sql/dsx-admin-releases.sql to add and edit from here.", "شغّل sql/dsx-admin-releases.sql للإضافة والتحرير من هنا.");
                list.appendChild(el("p", "sr-empty", t("Read only until sql/dsx-admin-releases.sql has been run in the database. Ordering, editing and adding turn on with it.", "قراءة فقط حتى يُشغَّل sql/dsx-admin-releases.sql في قاعدة البيانات. الترتيب والتحرير والإضافة تعمل بعده.")));
            }
            if (!rows.length) {
                list.appendChild(el("p", "sr-empty", t("No releases recorded yet.", "لا إصدارات مسجّلة بعد.")));
                return;
            }
            rows.forEach(function(row, i) {
                list.appendChild(releaseRow(row, i, rows));
            });
        }).catch(function() {
            note.textContent = t("Could not load the releases.", "تعذّر تحميل الإصدارات.");
        });
    }
    function releaseRow(row, index, rows) {
        var card = el("article", "admin-row");
        var order = el("div", "admin-order");
        [ [ "up", "↑", -1 ], [ "down", "↓", 1 ] ].forEach(function(spec) {
            var b = el("button", "btn btn-ghost btn-sm", spec[1]);
            b.type = "button";
            b.title = spec[0] === "up" ? t("Move up", "إلى أعلى") : t("Move down", "إلى أسفل");
            b.disabled = readOnly || spec[2] === -1 && index === 0 || spec[2] === 1 && index === rows.length - 1;
            b.addEventListener("click", function() {
                b.disabled = true;
                window.DSXRpc("dsx_admin_move_release", {
                    p_code: code(),
                    p_id: row.id,
                    p_dir: spec[2]
                }).then(function() {
                    renderReleases();
                }).catch(function() {
                    b.disabled = false;
                    window.alert(t("Could not move it. Has sql/dsx-admin-releases.sql been run?", "تعذّر التحريك. هل شُغّل sql/dsx-admin-releases.sql؟"));
                });
            });
            order.appendChild(b);
        });
        card.appendChild(order);
        var main = el("div", "admin-row-main");
        var head = el("p", "admin-row-title");
        head.appendChild(el("strong", null, row.version || "(no version)"));
        if (index === 0) head.appendChild(el("span", "badge badge-live", t("current", "الحالي")));
        main.appendChild(head);
        var meta = el("p", "inbox-meta", [ fmtDate(row.released_on || row.created_at), fmtBytes(row.size_bytes), row.url ? row.url : "" ].filter(Boolean).join(" · "));
        main.appendChild(meta);
        if (row.notes) main.appendChild(el("p", "admin-row-notes", row.notes));
        if (row.sha256) main.appendChild(el("p", "release-hash", row.sha256));
        card.appendChild(main);
        var actions = el("div", "admin-row-actions");
        var edit = el("button", "btn btn-ghost btn-sm", t("Edit", "تحرير"));
        edit.type = "button";
        edit.disabled = readOnly;
        edit.addEventListener("click", function() {
            openEditor(row);
        });
        actions.appendChild(edit);
        var del = el("button", "btn btn-ghost btn-sm", t("Delete", "احذف"));
        del.type = "button";
        del.addEventListener("click", function() {
            if (!window.confirm(t("Remove this release from the history?", "تحذف هذا الإصدار من السجل؟"))) return;
            del.disabled = true;
            window.DSXRpc("dsx_admin_delete_release", {
                p_code: code(),
                p_id: row.id
            }).then(function() {
                renderReleases();
            }).catch(function() {
                del.disabled = false;
            });
        });
        actions.appendChild(del);
        card.appendChild(actions);
        return card;
    }
    function openEditor(row) {
        body.innerHTML = "";
        var bar = el("div", "admin-sec-head");
        bar.appendChild(el("h2", null, row ? t("Edit a release", "تحرير إصدار") : t("Add a release", "إضافة إصدار")));
        var back = el("button", "btn btn-ghost btn-sm", t("Back to the list", "رجوع إلى القائمة"));
        back.type = "button";
        back.addEventListener("click", renderReleases);
        bar.appendChild(back);
        body.appendChild(bar);
        var grid = el("div", "admin-editor");
        var form = el("div", "card admin-form");
        var f = {};
        f.version = field(t("Version", "رقم الإصدار"), row && row.version, "text");
        f.released_on = field(t("Release date (year-month-day)", "تاريخ الإصدار (سنة-شهر-يوم)"), row && row.released_on, "date");
        f.notes = field(t("What changed in this version", "ما تغيّر في هذا الإصدار"), row && row.notes, "textarea");
        f.url = field(t("File URL (the download button points here)", "رابط الملف (زر التحميل يشير إلى هنا)"), row && row.url, "text");
        f.size_bytes = field(t("Size in bytes", "الحجم بالبايت"), row && row.size_bytes, "number");
        f.sha256 = field(t("SHA-256 of the file", "بصمة SHA-256 للملف"), row && row.sha256, "text");
        [ "version", "released_on", "notes", "url", "size_bytes", "sha256" ].forEach(function(k) {
            form.appendChild(f[k].wrap);
        });
        var actions = el("div", "inbox-actions");
        var save = el("button", "btn btn-primary btn-sm", t("Save and publish", "احفظ وانشر"));
        save.type = "button";
        var status = el("span", "form-status");
        actions.appendChild(save);
        actions.appendChild(status);
        form.appendChild(actions);
        grid.appendChild(form);
        var previewWrap = el("div", "admin-preview");
        previewWrap.appendChild(el("p", "skin-meta", t("How the entry will look on the page", "كيف سيظهر الإدخال على الصفحة")));
        var preview = el("div", "admin-preview-card");
        previewWrap.appendChild(preview);
        grid.appendChild(previewWrap);
        body.appendChild(grid);
        function values() {
            return {
                version: (f.version.box.value || "").trim(),
                released_on: (f.released_on.box.value || "").trim() || null,
                notes: (f.notes.box.value || "").trim() || null,
                url: (f.url.box.value || "").trim() || null,
                size_bytes: (f.size_bytes.box.value || "").trim() ? Number(String(f.size_bytes.box.value).replace(/[^0-9]/g, "")) : null,
                sha256: (f.sha256.box.value || "").trim().toLowerCase() || null
            };
        }
        function drawPreview() {
            var v = values();
            preview.innerHTML = "";
            var card = el("article", "card release-card");
            var head = el("div", "release-head");
            head.appendChild(el("h3", null, v.version || t("(no version)", "(بلا رقم)")));
            head.appendChild(el("span", "badge badge-live", t("Current", "الحالي")));
            card.appendChild(head);
            card.appendChild(el("p", "release-date", fmtDate(v.released_on) || t("No date", "بلا تاريخ")));
            if (v.notes) card.appendChild(el("p", null, v.notes));
            if (v.url) {
                var a = el("a", "btn btn-ghost btn-sm", t("Download this version", "نزّل هذا الإصدار"));
                a.href = v.url;
                a.rel = "noopener";
                a.addEventListener("click", function(e) {
                    e.preventDefault();
                });
                card.appendChild(a);
            }
            var meta = el("div", "skin-meta");
            if (v.size_bytes) meta.appendChild(el("span", null, fmtBytes(v.size_bytes)));
            if (meta.childNodes.length) card.appendChild(meta);
            preview.appendChild(card);
        }
        Object.keys(f).forEach(function(k) {
            f[k].box.addEventListener("input", drawPreview);
            f[k].box.addEventListener("change", drawPreview);
        });
        drawPreview();
        save.addEventListener("click", function() {
            var v = values();
            if (!v.version) {
                status.textContent = t("The version is required.", "رقم الإصدار مطلوب.");
                return;
            }
            save.disabled = true;
            status.textContent = t("Saving…", "جارٍ الحفظ…");
            var payload = {
                p_code: code(),
                p_id: row ? row.id : null,
                p_version: v.version,
                p_notes: v.notes,
                p_url: v.url,
                p_size: v.size_bytes,
                p_sha256: v.sha256,
                p_released_on: v.released_on
            };
            var call = window.DSXRpc("dsx_admin_save_release", payload).catch(function(err) {
                if (row) throw err;
                return window.DSXRpc("dsx_add_release", {
                    p_code: code(),
                    p_version: v.version,
                    p_notes: v.notes,
                    p_url: v.url,
                    p_size: v.size_bytes,
                    p_sha256: v.sha256,
                    p_released_on: v.released_on
                });
            });
            call.then(function() {
                status.textContent = t("Saved and published.", "حُفظ ونُشر.");
                renderReleases();
            }).catch(function() {
                save.disabled = false;
                status.textContent = t("Not saved. Has sql/dsx-admin-releases.sql been run?", "لم يُحفظ. هل شُغّل sql/dsx-admin-releases.sql؟");
            });
        });
    }
    function renderMessages() {
        body.innerHTML = "";
        var note = el("p", "sr-empty", t("Loading…", "جارٍ التحميل…"));
        body.appendChild(note);
        window.DSXRpc("dsx_admin_inbox", {
            p_code: code()
        }).then(function(rows) {
            if (note.parentNode) note.parentNode.removeChild(note);
            rows = Array.isArray(rows) ? rows : [];
            body.appendChild(el("h2", null, t("Messages", "الرسائل") + " · " + rows.length));
            if (!rows.length) {
                body.appendChild(el("p", "sr-empty", t("No messages yet.", "لا رسائل بعد.")));
                return;
            }
            rows.forEach(function(m) {
                var card = el("article", "inbox-item");
                var when = "";
                try {
                    when = new Date(m.created_at).toLocaleString(ar() ? "ar-EG" : "en-GB");
                } catch (e) {
                    when = m.created_at;
                }
                card.appendChild(el("p", "inbox-meta", [ when, m.contact, m.lang ].filter(Boolean).join(" · ")));
                card.appendChild(el("p", "inbox-body", m.body));
                var ta = el("textarea", "inbox-reply");
                ta.rows = 3;
                ta.placeholder = t("Write the reply…", "اكتب الرد…");
                ta.value = m.reply || "";
                card.appendChild(ta);
                var row = el("div", "inbox-actions");
                var send = el("button", "btn btn-primary btn-sm", m.reply ? t("Update the reply", "تحديث الرد") : t("Send the reply", "أرسل الرد"));
                send.type = "button";
                var st = el("span", "form-status");
                send.addEventListener("click", function() {
                    var text = (ta.value || "").trim();
                    if (!text) {
                        st.textContent = t("The reply is empty.", "الرد فارغ.");
                        return;
                    }
                    send.disabled = true;
                    window.DSXRpc("dsx_admin_reply", {
                        p_code: code(),
                        p_id: m.id,
                        p_reply: text
                    }).then(function() {
                        st.textContent = t("Reply saved.", "حُفظ الرد.");
                        send.disabled = false;
                        m.reply = text;
                        send.textContent = t("Update the reply", "تحديث الرد");
                    }).catch(function() {
                        send.disabled = false;
                        st.textContent = t("Not saved.", "لم يُحفظ.");
                    });
                });
                var del = el("button", "btn btn-ghost btn-sm", t("Delete", "احذف"));
                del.type = "button";
                del.addEventListener("click", function() {
                    if (!window.confirm(t("Delete this message for good?", "تحذف هذه الرسالة نهائيًا؟"))) return;
                    del.disabled = true;
                    window.DSXRpc("dsx_admin_delete", {
                        p_code: code(),
                        p_id: m.id
                    }).then(function() {
                        renderMessages();
                    }).catch(function() {
                        del.disabled = false;
                    });
                });
                row.appendChild(send);
                row.appendChild(del);
                row.appendChild(st);
                card.appendChild(row);
                body.appendChild(card);
            });
        }).catch(function() {
            note.textContent = t("Could not open the messages.", "تعذّر فتح الرسائل.");
        });
    }
    var days = 30;
    function renderAnalytics() {
        body.innerHTML = "";
        body.appendChild(el("h2", null, t("Visits, downloads and copies", "الزيارات والتحميلات والنسخ")));
        var pick = el("div", "inbox-tabs");
        [ 7, 30, 90 ].forEach(function(d) {
            var b = el("button", "btn btn-sm " + (days === d ? "btn-primary" : "btn-ghost"), t("Last " + d + " days", "آخر " + d + " يوم"));
            b.type = "button";
            b.addEventListener("click", function() {
                days = d;
                renderAnalytics();
            });
            pick.appendChild(b);
        });
        body.appendChild(pick);
        var note = el("p", "sr-empty", t("Counting…", "جارٍ الحساب…"));
        body.appendChild(note);
        Promise.all([ window.DSXRpc("dsx_admin_analytics_summary", {
            p_code: code(),
            p_days: days
        }), window.DSXRpc("dsx_admin_analytics", {
            p_code: code(),
            p_days: days
        }) ]).then(function(res) {
            if (note.parentNode) note.parentNode.removeChild(note);
            var summary = Array.isArray(res[0]) ? res[0] : [];
            if (!summary.length) {
                body.appendChild(el("p", "sr-empty", t("No numbers yet. Counting starts once the analytics file has been run.", "لا أرقام بعد. يبدأ العدّ بعد تشغيل ملف التحليلات.")));
                return;
            }
            drawAnalytics(summary, Array.isArray(res[1]) ? res[1] : []);
        }).catch(function() {
            if (note.parentNode) note.parentNode.removeChild(note);
            body.appendChild(el("p", "sr-empty", t("No numbers yet. Counting starts once the analytics file has been run.", "لا أرقام بعد. يبدأ العدّ بعد تشغيل ملف التحليلات.")));
        });
    }
    function drawAnalytics(summary, daily) {
        var label = {
            visit: t("Page views", "زيارة"),
            download: t("Downloads", "تحميل"),
            copy: t("Script copies", "نسخ السكربت")
        };
        var totals = {}, rows = [];
        summary.forEach(function(r) {
            if (r.name === "*total*") {
                totals[r.kind] = Number(r.total || 0);
            } else {
                rows.push(r);
            }
        });
        var cards = el("div", "an-cards");
        [ "visit", "download", "copy" ].forEach(function(k) {
            var c = el("div", "an-card");
            c.appendChild(el("p", "an-num", String(totals[k] || 0)));
            c.appendChild(el("p", "an-lab", label[k] + " · " + t("last " + days + " days", "آخر " + days + " يوم")));
            cards.appendChild(c);
        });
        body.appendChild(cards);
        var byFile = rows.filter(function(r) {
            return r.kind !== "visit";
        }).sort(function(a, b) {
            return Number(b.total) - Number(a.total);
        });
        if (byFile.length) {
            var box = el("div", "an-block");
            box.appendChild(el("p", "inbox-title", t("Per file", "لكل ملف")));
            var table = el("table", "an-table");
            var thead = el("thead"), hr = el("tr");
            [ t("Kind", "النوع"), t("File", "الملف"), t("Count", "العدد"), t("Days with activity", "أيام فيها نشاط") ].forEach(function(h) {
                hr.appendChild(el("th", null, h));
            });
            thead.appendChild(hr);
            table.appendChild(thead);
            var tbody = el("tbody");
            byFile.forEach(function(r) {
                var tr = el("tr");
                tr.appendChild(el("td", null, label[r.kind] || r.kind));
                var td = el("td");
                td.appendChild(el("code", null, r.name));
                tr.appendChild(td);
                tr.appendChild(el("td", null, String(r.total)));
                tr.appendChild(el("td", null, String(r.days)));
                tbody.appendChild(tr);
            });
            table.appendChild(tbody);
            var wrap = el("div", "table-wrap");
            wrap.appendChild(table);
            box.appendChild(wrap);
            body.appendChild(box);
        }
        [ "visit", "download", "copy" ].forEach(function(k) {
            var series = {}, max = 0;
            daily.filter(function(r) {
                return r.kind === k;
            }).forEach(function(r) {
                series[r.day] = (series[r.day] || 0) + Number(r.total || 0);
                if (series[r.day] > max) max = series[r.day];
            });
            var list = Object.keys(series).sort();
            if (!list.length) return;
            var block = el("div", "an-block");
            block.appendChild(el("p", "inbox-title", label[k] + " · " + t("day by day", "يومًا بيوم")));
            list.forEach(function(d) {
                var row = el("div", "an-row");
                row.appendChild(el("span", "an-day", d));
                var track = el("span", "an-track"), bar = el("span", "an-bar");
                bar.style.width = Math.max(2, Math.round(series[d] / max * 100)) + "%";
                track.appendChild(bar);
                row.appendChild(track);
                row.appendChild(el("span", "an-val", String(series[d])));
                block.appendChild(row);
            });
            body.appendChild(block);
        });
    }
    if (code()) {
        window.DSXRpc("dsx_admin_inbox", {
            p_code: code()
        }).then(function(rows) {
            if (Array.isArray(rows)) openPanel();
        }).catch(function() {
            clearCode();
        });
    }
})();