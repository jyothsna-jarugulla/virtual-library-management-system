// recommendation.js

// Fetch AI Recommendations dynamically from backend
function fetchRecommendations() {
    fetch('/api/recommendations')
        .then(res => res.json())
        .then(data => {
            const container = document.getElementById('recommendationsList');
            if (!container) return;

            container.innerHTML = data.recommendations.map(rec => `
                <div style="border:1px solid #ddd;border-radius:8px;padding:10px;margin-bottom:10px;">
                    <div style="font-weight:bold;color:#2563eb;">${rec.title}</div>
                    <div style="font-size:12px;color:#666;">by ${rec.author || 'Unknown'}</div>
                    <div style="font-size:12px;color:#059669;">${rec.reason}</div>
                    <div style="display:flex;justify-content:space-between;align-items:center;">
                        <span style="font-size:11px;padding:2px 6px;background:#e5e7eb;border-radius:8px;">${rec.category}</span>
                        <a href="${rec.url}" target="_blank"><button style="padding:4px 8px;font-size:11px;">View</button></a>
                    </div>
                </div>
            `).join('');
        })
        .catch(err => console.error('Error fetching recommendations:', err));
}

// Fetch trending books dynamically
function fetchTrending() {
    fetch('/api/trending')
        .then(res => res.json())
        .then(data => {
            const container = document.getElementById('trendingList');
            if (!container) return;

            container.innerHTML = data.trending.map(book => `
                <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid #eee;">
                    <span>${book.title}</span>
                    <span style="background:#e5e7eb;padding:2px 8px;border-radius:12px;font-size:12px;">${book.views} views</span>
                </div>
            `).join('');
        })
        .catch(err => console.error('Error fetching trending books:', err));
}

// Fetch library stats dynamically
function fetchLibraryStats() {
    fetch('/api/stats')
        .then(res => res.json())
        .then(data => {
            const container = document.getElementById('libraryStats');
            if (!container) return;

            container.innerHTML = `
                <div style="display:flex;justify-content:space-between;font-size:14px;margin-bottom:8px;">
                    <span>Total Books:</span><span style="font-weight:bold;">${data.total}</span>
                </div>
                <div style="display:flex;justify-content:space-between;font-size:14px;margin-bottom:8px;">
                    <span>Available:</span><span style="font-weight:bold;color:#10b981;">${data.available}</span>
                </div>
                <div style="display:flex;justify-content:space-between;font-size:14px;">
                    <span>Borrowed:</span><span style="font-weight:bold;color:#f59e0b;">${data.borrowed}</span>
                </div>
            `;
        })
        .catch(err => console.error('Error fetching library stats:', err));
}

// Call on page load
document.addEventListener('DOMContentLoaded', function() {
    fetchRecommendations();
    fetchTrending();
    fetchLibraryStats();
});
