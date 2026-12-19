// ==UserScript==
// @name         MAL history helper for MAL-start-end
// @namespace    https://github.com/SempiternalSloth/MAL-start-end
// @version      1.1
// @description  Fetches MAL's edit history page using your own MAL login and hands it to the MAL-start-end page.
// @match        https://sempiternalsloth.github.io/MAL-start-end/*
// @grant        GM_xmlhttpRequest
// @connect      myanimelist.net
// ==/UserScript==

(() => {
    'use strict';

    const ALLOWED = 'https://myanimelist.net/ajaxtb.php?';

    const reply = (reqId, data) => {
        window.postMessage({
            type: 'mal-history-response',
            reqId,
            ...data
        }, location.origin);
    };

    window.addEventListener('message', e => {
        if (e.origin !== location.origin) return;

        const m = e.data;

        if (
            !m ||
            m.type !== 'mal-history-request' ||
            typeof m.url !== 'string'
        ) return;

        let url;

        try {
            url = new URL(m.url);
        } catch {
            reply(m.reqId, {
                error: 'Invalid history URL.'
            });
            return;
        }

        if (
            url.origin !== 'https://myanimelist.net' ||
            url.pathname !== '/ajaxtb.php' ||
            !url.searchParams.has('keepThis') ||
            !(
                url.searchParams.has('detailedmid') ||
                url.searchParams.has('detailedaid')
            )
        ) {
            reply(m.reqId, {
                error: 'Blocked: not a MAL history URL.'
            });
            return;
        }

        GM_xmlhttpRequest({
            method: 'GET',
            url: url.href,
            timeout: 15000,

            onload: r => {
                reply(m.reqId, {
                    html: r.responseText,
                    status: r.status,
                    finalUrl: r.finalUrl
                });
            },

            onerror: () => {
                reply(m.reqId, {
                    error: 'Request to MAL failed.'
                });
            },

            ontimeout: () => {
                reply(m.reqId, {
                    error: 'Request to MAL timed out.'
                });
            }
        });
    });
})();
