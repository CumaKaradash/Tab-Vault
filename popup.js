document.addEventListener('DOMContentLoaded', async () => {
  const tabList = document.getElementById('tab-list');
  const statsText = document.getElementById('stats');

  async function updateTabList() {
    // Get all tabs
    const tabs = await chrome.tabs.query({ currentWindow: true });
    
    // Group by domain
    const groups = {};
    tabs.forEach(tab => {
      try {
        const url = new URL(tab.url);
        const domain = url.hostname.replace('www.', '');
        if (!groups[domain]) {
          groups[domain] = {
            domain: domain,
            tabs: [],
            favicon: tab.favIconUrl || `chrome-extension://${chrome.runtime.id}/_favicon/?pageUrl=${encodeURIComponent(tab.url)}&size=32`
          };
        }
        groups[domain].tabs.push(tab.id);
      } catch (e) {
        // Fallback for special pages such as chrome://
        const domain = 'System Pages';
        if (!groups[domain]) {
          groups[domain] = { domain, tabs: [], favicon: '' };
        }
        groups[domain].tabs.push(tab.id);
      }
    });

    // Clear the list
    tabList.innerHTML = '';
    
    // Update statistics
    statsText.textContent = `Total: ${tabs.length} Tabs`;

    // List groups (sorted by tab count, descending)
    const sortedGroups = Object.values(groups).sort((a, b) => b.tabs.length - a.tabs.length);

    sortedGroups.forEach(group => {
      const card = document.createElement('div');
      card.className = 'tab-card';
      
      card.innerHTML = `
        <div class="tab-info">
          <img src="${group.favicon}" class="favicon">
          <div class="domain-details">
            <span class="domain-name">${group.domain}</span>
            <span class="tab-count">${group.tabs.length} Tabs</span>
          </div>
        </div>
        <button class="close-btn" data-ids='${JSON.stringify(group.tabs)}'>Close All</button>
      `;

      // Fall back to Google's favicon service if the favicon fails to load
      const img = card.querySelector('.favicon');
      img.addEventListener('error', () => {
        img.src = `https://www.google.com/s2/favicons?domain=${group.domain}`;
      });

      // Close button handler
      card.querySelector('.close-btn').addEventListener('click', async (e) => {
        const ids = JSON.parse(e.target.getAttribute('data-ids'));
        await chrome.tabs.remove(ids);
        updateTabList(); // Refresh the list
      });

      tabList.appendChild(card);
    });

    if (tabs.length === 0) {
      tabList.innerHTML = '<div class="loading">No open tabs found.</div>';
    }
  }

  // Initial load
  updateTabList();
});
