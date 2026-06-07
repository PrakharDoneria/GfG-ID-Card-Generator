/**
 * api.js — Backend proxy fetch functions
 * DevCard Pro — GeeksforGeeks Developer ID Generator
 */

const API = {
    /**
     * Fetch user profile details from community API.
     * @param {string} handle
     * @returns {Promise<Object>}
     */
    async fetchProfile(handle) {
        const res = await fetch(`/api/profile/${encodeURIComponent(handle)}`);
        if (!res.ok) throw new Error(`Profile fetch failed (${res.status})`);
        return res.json();
    },

    /**
     * Fetch difficulty-wise problem submissions.
     * @param {string} handle
     * @returns {Promise<Object>}
     */
    async fetchSubmissions(handle) {
        const res = await fetch(`/api/submissions/${encodeURIComponent(handle)}`);
        if (!res.ok) throw new Error(`Submissions fetch failed (${res.status})`);
        return res.json();
    },

    /**
     * Fetch year-wise submission counts for streak and total.
     * @param {string} handle
     * @param {string|number} year  defaults to current year
     * @returns {Promise<Object>}
     */
    async fetchYearlyActivity(handle, year) {
        const y = year || new Date().getFullYear();
        const res = await fetch(`/api/submissions-year/${encodeURIComponent(handle)}?year=${y}`);
        if (!res.ok) throw new Error(`Activity fetch failed (${res.status})`);
        return res.json();
    },

    /**
     * Proxied avatar image URL (avoids CORS / canvas taint).
     * @param {string} rawUrl
     * @returns {string}
     */
    avatarProxy(rawUrl) {
        if (!rawUrl) return '/static/images/default-avatar.svg';
        return `/api/image-proxy?url=${encodeURIComponent(rawUrl)}`;
    },

    /**
     * Calculate consecutive coding streak from date-keyed map.
     * @param {Object} submissionMap  { "YYYY-MM-DD": count, ... }
     * @returns {number}
     */
    calculateStreak(submissionMap) {
        const dates = Object.keys(submissionMap)
            .map(d => { const dt = new Date(d); dt.setHours(0,0,0,0); return dt; })
            .sort((a, b) => b - a);

        if (!dates.length) return 0;

        const today = new Date(); today.setHours(0,0,0,0);
        const yesterday = new Date(today); yesterday.setDate(today.getDate() - 1);

        const last = dates[0];
        if (last < yesterday) return 0; // broken

        let streak = 1;
        let cursor = last;

        for (let i = 1; i < dates.length; i++) {
            const diff = Math.round((cursor - dates[i]) / 86_400_000);
            if (diff === 1) { streak++; cursor = dates[i]; }
            else if (diff > 1) break;
        }
        return streak;
    }
};
