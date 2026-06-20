document.addEventListener('DOMContentLoaded', () => {
    // State variables
    let releaseNotes = [];
    let activeFilter = 'all';
    let searchQuery = '';
    let selectedUpdate = null;

    // Cache elements
    const refreshBtn = document.getElementById('refresh-btn');
    const exportBtn = document.getElementById('export-btn');
    const retryBtn = document.getElementById('retry-btn');
    const searchInput = document.getElementById('search-input');
    const tagFilters = document.getElementById('tag-filters');
    const notesFeed = document.getElementById('notes-feed');
    const loadingState = document.getElementById('loading-state');
    const errorState = document.getElementById('error-state');
    const emptyState = document.getElementById('empty-state');
    const errorMessage = document.getElementById('error-message');

    // Tweet Modal Elements
    const tweetModal = document.getElementById('tweet-modal');
    const closeModalBtn = document.getElementById('close-modal-btn');
    const cancelTweetBtn = document.getElementById('cancel-tweet-btn');
    const sendTweetBtn = document.getElementById('send-tweet-btn');
    const tweetTextarea = document.getElementById('tweet-textarea');
    const modalUpdatePreview = document.getElementById('modal-update-preview');
    const charCount = document.getElementById('char-count');
    const quickTagBtns = document.querySelectorAll('.quick-tag-btn');
    const progressCircle = document.querySelector('.progress-ring__circle');
    
    // Progress Circle setup
    const radius = progressCircle.r.baseVal.value;
    const circumference = radius * 2 * Math.PI;
    progressCircle.style.strokeDasharray = `${circumference} ${circumference}`;
    progressCircle.style.strokeDashoffset = circumference;

    // Load initial data
    fetchReleaseNotes();

    // Event listeners
    refreshBtn.addEventListener('click', () => fetchReleaseNotes(true));
    exportBtn.addEventListener('click', exportToCSV);
    retryBtn.addEventListener('click', () => fetchReleaseNotes(true));
    
    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value.toLowerCase().strip();
        renderFeed();
    });

    // Strip utility helper
    String.prototype.strip = function() {
        return this.replace(/^\s+|\s+$/g, '');
    };

    // Filter tags click handler
    tagFilters.addEventListener('click', (e) => {
        const btn = e.target.closest('.tag-btn');
        if (!btn) return;
        
        document.querySelectorAll('.tag-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        activeFilter = btn.dataset.filter;
        renderFeed();
    });

    // Close Modal Event Listeners
    closeModalBtn.addEventListener('click', closeTweetModal);
    cancelTweetBtn.addEventListener('click', closeTweetModal);
    tweetModal.addEventListener('click', (e) => {
        if (e.target === tweetModal) closeTweetModal();
    });

    // Character limit counter and indicator ring
    tweetTextarea.addEventListener('input', updateCharCount);

    // Quick tag clicks
    quickTagBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tag = btn.dataset.tag;
            const currentVal = tweetTextarea.value;
            if ((currentVal + ' ' + tag).length <= 280) {
                tweetTextarea.value = currentVal ? `${currentVal} ${tag}` : tag;
                updateCharCount();
            }
        });
    });

    // Open Web Intent for Tweet
    sendTweetBtn.addEventListener('click', () => {
        const text = encodeURIComponent(tweetTextarea.value);
        const url = `https://twitter.com/intent/tweet?text=${text}`;
        window.open(url, '_blank', 'noopener,noreferrer');
        closeTweetModal();
    });

    // API Call
    async function fetchReleaseNotes(forceRefresh = false) {
        showState('loading');
        
        // Add spin animation to refresh button
        const refreshIcon = refreshBtn.querySelector('i');
        refreshIcon.classList.add('fa-spin-custom');
        refreshBtn.disabled = true;

        try {
            const endpoint = forceRefresh ? '/api/release-notes?refresh=true' : '/api/release-notes';
            const response = await fetch(endpoint);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            if (data.error && (!data.notes || data.notes.length === 0)) {
                throw new Error(data.error);
            }
            
            releaseNotes = data.notes;
            renderFeed();
        } catch (error) {
            console.error('Error fetching release notes:', error);
            errorMessage.textContent = error.message || 'Failed to fetch the latest updates from Google Cloud feed.';
            showState('error');
        } finally {
            // Remove spin animation
            refreshIcon.classList.remove('fa-spin-custom');
            refreshBtn.disabled = false;
        }
    }

    // Render feed to UI
    function renderFeed() {
        notesFeed.innerHTML = '';
        let visibleCount = 0;

        releaseNotes.forEach(day => {
            // Filter updates for this date
            const filteredUpdates = day.updates.filter(update => {
                const matchesType = activeFilter === 'all' || update.type.toLowerCase() === activeFilter;
                
                // Extract plain text for search match
                const tempDiv = document.createElement('div');
                tempDiv.innerHTML = update.description;
                const plainText = tempDiv.textContent || tempDiv.innerText || "";
                
                const matchesSearch = searchQuery === '' || 
                    plainText.toLowerCase().includes(searchQuery) ||
                    update.type.toLowerCase().includes(searchQuery) ||
                    day.date.toLowerCase().includes(searchQuery);

                return matchesType && matchesSearch;
            });

            if (filteredUpdates.length > 0) {
                visibleCount += filteredUpdates.length;

                // Create date group
                const dateGroup = document.createElement('div');
                dateGroup.className = 'date-group';

                const dateHeader = document.createElement('div');
                dateHeader.className = 'date-header';
                dateHeader.innerHTML = `<i class="fa-regular fa-calendar-days"></i> ${day.date}`;
                dateGroup.appendChild(dateHeader);

                // Render each update
                filteredUpdates.forEach(update => {
                    const card = document.createElement('div');
                    card.className = 'update-card';

                    const typeClass = update.type.toLowerCase();
                    const badgeClass = ['feature', 'changed', 'fixed', 'issue', 'announcement'].includes(typeClass) 
                        ? typeClass 
                        : 'update';

                    card.innerHTML = `
                        <div class="card-top">
                            <span class="badge ${badgeClass}">${update.type}</span>
                            <div class="card-actions">
                                <button class="btn-icon btn-copy-action" title="Copy clean text to clipboard">
                                    <i class="fa-regular fa-copy"></i>
                                </button>
                                <button class="btn-icon btn-tweet-action" title="Share this update on Twitter">
                                    <i class="fa-brands fa-x-twitter"></i>
                                </button>
                                <a href="${day.link}" target="_blank" rel="noopener noreferrer" class="btn-icon" title="View official release notes">
                                    <i class="fa-solid fa-arrow-up-right-from-square"></i>
                                </a>
                            </div>
                        </div>
                        <div class="update-description">${update.description}</div>
                    `;

                    // Bind copy button event
                    const copyBtn = card.querySelector('.btn-copy-action');
                    copyBtn.addEventListener('click', async () => {
                        const cleanText = getCleanText(update.description);
                        try {
                            await navigator.clipboard.writeText(cleanText);
                            const copyIcon = copyBtn.querySelector('i');
                            copyIcon.className = 'fa-solid fa-check';
                            copyIcon.style.color = 'var(--color-feature)';
                            setTimeout(() => {
                                copyIcon.className = 'fa-regular fa-copy';
                                copyIcon.style.color = '';
                            }, 2000);
                        } catch (err) {
                            console.error('Failed to copy text: ', err);
                        }
                    });

                    // Bind tweet button event
                    const tweetBtn = card.querySelector('.btn-tweet-action');
                    tweetBtn.addEventListener('click', () => {
                        openTweetModal(day.date, update, day.link);
                    });

                    dateGroup.appendChild(card);
                });

                notesFeed.appendChild(dateGroup);
            }
        });

        if (visibleCount === 0) {
            showState('empty');
        } else {
            showState('feed');
        }
    }

    // State switcher helper
    function showState(state) {
        loadingState.classList.add('hidden');
        errorState.classList.add('hidden');
        emptyState.classList.add('hidden');
        notesFeed.classList.add('hidden');

        if (state === 'loading') {
            loadingState.classList.remove('hidden');
        } else if (state === 'error') {
            errorState.classList.remove('hidden');
        } else if (state === 'empty') {
            emptyState.classList.remove('hidden');
        } else if (state === 'feed') {
            notesFeed.classList.remove('hidden');
        }
    }

    // Helper to clean HTML text
    function getCleanText(html) {
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = html;
        return (tempDiv.textContent || tempDiv.innerText || "").strip();
    }

    // Modal Operations
    function openTweetModal(date, update, link) {
        selectedUpdate = { date, update, link };
        
        const cleanDescription = getCleanText(update.description);
        modalUpdatePreview.textContent = cleanDescription;
        
        // Formulate prefilled text: "BigQuery [Type] (Date): Description [Link]"
        const intro = `BigQuery ${update.type} (${date}): `;
        const footer = `\n\nRead more: ${link}`;
        
        // Fit description into the limit (280 - intro - footer)
        const allowedDescLength = 280 - intro.length - footer.length;
        let truncatedDesc = cleanDescription;
        if (cleanDescription.length > allowedDescLength) {
            truncatedDesc = cleanDescription.slice(0, allowedDescLength - 3) + '...';
        }
        
        tweetTextarea.value = `${intro}${truncatedDesc}${footer}`;
        
        tweetModal.classList.remove('hidden');
        updateCharCount();
        tweetTextarea.focus();
    }

    function closeTweetModal() {
        tweetModal.classList.add('hidden');
        selectedUpdate = null;
    }

    function updateCharCount() {
        const len = tweetTextarea.value.length;
        const remaining = 280 - len;
        charCount.textContent = remaining;

        // Visual progress circle updates
        const percentage = Math.min(len / 280, 1);
        const offset = circumference - (percentage * circumference);
        progressCircle.style.strokeDashoffset = offset;

        // Class and color switching based on length warnings
        const counterContainer = document.querySelector('.char-counter-container');
        counterContainer.classList.remove('char-warning', 'char-danger');
        
        if (remaining <= 0) {
            counterContainer.classList.add('char-danger');
            progressCircle.style.stroke = '#ef4444';
            sendTweetBtn.disabled = true;
        } else if (remaining <= 20) {
            counterContainer.classList.add('char-warning');
            progressCircle.style.stroke = '#eab308';
            sendTweetBtn.disabled = false;
        } else {
            progressCircle.style.stroke = '#3b82f6';
            sendTweetBtn.disabled = false;
        }
    }

    function getFilteredNotes() {
        let list = [];
        releaseNotes.forEach(day => {
            day.updates.forEach(update => {
                const matchesType = activeFilter === 'all' || update.type.toLowerCase() === activeFilter;
                const cleanDesc = getCleanText(update.description);
                const matchesSearch = searchQuery === '' || 
                    cleanDesc.toLowerCase().includes(searchQuery) ||
                    update.type.toLowerCase().includes(searchQuery) ||
                    day.date.toLowerCase().includes(searchQuery);

                if (matchesType && matchesSearch) {
                    list.push({
                        date: day.date,
                        type: update.type,
                        description: cleanDesc,
                        link: day.link
                    });
                }
            });
        });
        return list;
    }

    function exportToCSV() {
        const filtered = getFilteredNotes();
        if (filtered.length === 0) {
            alert('No release notes to export.');
            return;
        }
        
        let csvHeaders = '"Date","Type","Description","Link"\r\n';
        let csvRows = filtered.map(row => {
            const date = row.date.replace(/"/g, '""');
            const type = row.type.replace(/"/g, '""');
            const description = row.description.replace(/"/g, '""');
            const link = row.link.replace(/"/g, '""');
            return `"${date}","${type}","${description}","${link}"`;
        }).join('\r\n');
        
        const blob = new Blob([csvHeaders + csvRows], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", `bigquery_release_notes_${new Date().toISOString().slice(0,10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }
});
