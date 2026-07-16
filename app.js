document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide Icons
  lucide.createIcons();

  // --- Initial Manga Data ---
  const mangaList = [
    { 
      id: '1', 
      title: 'Dawn of the Sakura', 
      genre: 'fantasy', 
      author: 'Sri Vardhan', 
      desc: 'A fantasy epic set in a mythical landscape where magical cherry blossom trees hold the balance of life.', 
      chapters: ['Chapter 1: The First Blossom', 'Chapter 2: Raked Sand Ripples'] 
    },
    { 
      id: '2', 
      title: 'Nexus Chronicles', 
      genre: 'action', 
      author: 'Alex Rivera', 
      desc: 'High-octane cyberpunk action following a group of rogue developers attempting to breach the mainframe.', 
      chapters: ['Chapter 1: Code Injection', 'Chapter 2: Infinite Loops'] 
    },
    { 
      id: '3', 
      title: 'Zen Master', 
      genre: 'romance', 
      author: 'Yuki Sato', 
      desc: 'A slow-paced slice-of-life drama about a software architect finding serenity in a traditional Kyoto garden.', 
      chapters: ['Chapter 1: Coffee & Kanji', 'Chapter 2: Standard Alignments'] 
    }
  ];

  // --- App State ---
  let activeManga = null;
  let activeChapter = null;
  let currentPageIdx = 0;
  let totalPages = 4; // Mock pages per chapter
  let readingMode = 'vertical'; // 'vertical' (webtoon) or 'horizontal' (page swipe)
  let zoomLevel = 1.0;
  let activeGenreFilter = 'all';

  // --- DOM Elements ---
  const viewCatalog = document.getElementById('view-catalog');
  const viewReader = document.getElementById('view-reader');
  
  const headerBackBtn = document.getElementById('btn-back');
  const readerTitleInfo = document.getElementById('reader-title-info');
  const readerControls = document.getElementById('reader-controls');
  
  const pagesViewport = document.getElementById('pages-viewport');
  const readerNavFooter = document.getElementById('reader-nav-footer');
  const currentPageNum = document.getElementById('current-page-num');
  const totalPageNum = document.getElementById('total-page-num');

  const btnPrevPage = document.getElementById('btn-prev-page');
  const btnNextPage = document.getElementById('btn-next-page');
  
  const btnToggleFlow = document.getElementById('btn-toggle-flow');
  const btnZoomIn = document.getElementById('btn-zoom-in');
  const btnZoomOut = document.getElementById('btn-zoom-out');

  const btnDownload = document.getElementById('btn-download');
  const progressWrapper = document.getElementById('progress-wrapper');
  const downloadProgress = document.getElementById('download-progress');
  const offlineStatus = document.getElementById('offline-status');

  // --- Catalog Filters ---
  const filterBtns = document.querySelectorAll('.filter-btn');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeGenreFilter = btn.getAttribute('data-genre');
      renderCatalog();
    });
  });

  // --- Catalog Rendering ---
  function renderCatalog() {
    const grid = document.getElementById('manga-grid');
    grid.innerHTML = '';

    const filteredList = activeGenreFilter === 'all' 
      ? mangaList 
      : mangaList.filter(m => m.genre === activeGenreFilter);

    filteredList.forEach(m => {
      const card = document.createElement('article');
      card.className = 'manga-card';
      
      // Procedural art covers
      card.innerHTML = `
        <div class="cover-wrapper">
          <div class="cover-art-placeholder">${m.title}</div>
          <span class="genre-tag">${m.genre}</span>
        </div>
        <div class="card-details">
          <h3>${m.title}</h3>
          <p>${m.desc}</p>
          <div class="chapter-list">
            ${m.chapters.map((ch, idx) => `
              <button class="chapter-btn" data-manga-id="${m.id}" data-chapter-idx="${idx}">
                <span>${ch}</span>
                <i data-lucide="book-open"></i>
              </button>
            `).join('')}
          </div>
        </div>
      `;

      // Chapter button listeners
      card.querySelectorAll('.chapter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const mId = btn.getAttribute('data-manga-id');
          const chIdx = parseInt(btn.getAttribute('data-chapter-idx'), 10);
          loadChapter(mId, chIdx);
        });
      });

      grid.appendChild(card);
    });

    lucide.createIcons();
  }

  // --- Reader Logic ---
  function loadChapter(mangaId, chapterIdx) {
    activeManga = mangaList.find(m => m.id === mangaId);
    activeChapter = activeManga.chapters[chapterIdx];
    currentPageIdx = 0;
    
    // Update Header Metadata
    readerTitleInfo.querySelector('.manga-title').textContent = activeManga.title;
    readerTitleInfo.querySelector('.chapter-title').textContent = activeChapter;
    
    // Toggle views
    viewCatalog.classList.remove('active');
    viewReader.classList.add('active');
    headerBackBtn.classList.remove('hidden');
    readerTitleInfo.classList.remove('hidden');
    readerControls.classList.remove('hidden');
    
    // Check local storage download state
    const isDownloaded = localStorage.getItem(`offline-${mangaId}-${chapterIdx}`) === 'true';
    if (isDownloaded) {
      offlineStatus.textContent = 'Downloaded (Offline Ready)';
      btnDownload.querySelector('i').setAttribute('data-lucide', 'check');
      lucide.createIcons();
    } else {
      offlineStatus.textContent = 'Active (Connected)';
      btnDownload.querySelector('i').setAttribute('data-lucide', 'download-cloud');
      lucide.createIcons();
    }

    renderPages();
    updateReaderUI();
  }

  function renderPages() {
    pagesViewport.innerHTML = '';
    
    // Generate 4 mock manga pages
    for (let p = 1; p <= totalPages; p++) {
      const page = document.createElement('div');
      page.className = 'manga-page manga-page-art';
      page.setAttribute('data-index', p - 1);
      page.style.transform = `scale(${zoomLevel})`;

      page.innerHTML = `
        <div class="manga-page-header">${activeManga.title} — ${activeChapter}</div>
        <div class="manga-panel-mock">
          Page ${p} Artwork Simulation
        </div>
        <div class="manga-page-footer">Page ${p} / ${totalPages}</div>
      `;

      pagesViewport.appendChild(page);
    }
  }

  function updateReaderUI() {
    // Scroll vs Swipe Layout toggling
    if (readingMode === 'vertical') {
      pagesViewport.className = 'pages-viewport vertical-flow';
      readerNavFooter.classList.add('hidden');
      
      // Reset page transformations
      document.querySelectorAll('.manga-page').forEach(page => {
        page.className = 'manga-page manga-page-art';
        page.style.transform = `scale(${zoomLevel})`;
      });
    } else {
      pagesViewport.className = 'pages-viewport horizontal-flow';
      readerNavFooter.classList.remove('hidden');
      
      currentPageNum.textContent = currentPageIdx + 1;
      totalPageNum.textContent = totalPages;

      // Update swipe page positions
      const pages = document.querySelectorAll('.manga-page');
      pages.forEach((page, idx) => {
        page.className = 'manga-page manga-page-art';
        page.style.transform = `scale(${zoomLevel})`;
        
        if (idx === currentPageIdx) {
          page.classList.add('active');
        } else if (idx < currentPageIdx) {
          page.classList.add('prev-page');
        }
      });
    }
  }

  // Header Back to Library
  headerBackBtn.addEventListener('click', () => {
    viewReader.classList.remove('active');
    viewCatalog.classList.add('active');
    headerBackBtn.classList.add('hidden');
    readerTitleInfo.classList.add('hidden');
    readerControls.classList.add('hidden');
    readerNavFooter.classList.add('hidden');
  });

  // Flow Toggle (Vertical / Horizontal Swipe)
  btnToggleFlow.addEventListener('click', () => {
    readingMode = readingMode === 'vertical' ? 'horizontal' : 'vertical';
    updateReaderUI();
  });

  // Swipe Page Controls (Horizontal Mode)
  btnPrevPage.addEventListener('click', () => {
    if (currentPageIdx > 0) {
      currentPageIdx--;
      updateReaderUI();
    }
  });

  btnNextPage.addEventListener('click', () => {
    if (currentPageIdx < totalPages - 1) {
      currentPageIdx++;
      updateReaderUI();
    }
  });

  // Zoom Controls
  btnZoomIn.addEventListener('click', () => {
    if (zoomLevel < 1.4) {
      zoomLevel += 0.1;
      document.querySelectorAll('.manga-page').forEach(page => {
        page.style.transform = `scale(${zoomLevel})`;
      });
    }
  });

  btnZoomOut.addEventListener('click', () => {
    if (zoomLevel > 0.8) {
      zoomLevel -= 0.1;
      document.querySelectorAll('.manga-page').forEach(page => {
        page.style.transform = `scale(${zoomLevel})`;
      });
    }
  });

  // --- Offline Mode Cache Simulator ---
  btnDownload.addEventListener('click', () => {
    if (!activeManga) {
      alert('Open a chapter first to download it.');
      return;
    }

    const chIdx = activeManga.chapters.indexOf(activeChapter);
    const storageKey = `offline-${activeManga.id}-${chIdx}`;
    
    if (localStorage.getItem(storageKey) === 'true') {
      // Toggle Remove cache
      localStorage.removeItem(storageKey);
      offlineStatus.textContent = 'Active (Connected)';
      btnDownload.querySelector('i').setAttribute('data-lucide', 'download-cloud');
      lucide.createIcons();
      alert('🗑️ Chapter removed from offline storage.');
      return;
    }

    // Run caching progress simulation
    progressWrapper.classList.remove('hidden');
    downloadProgress.style.width = '0%';
    btnDownload.disabled = true;
    offlineStatus.textContent = 'Caching chapter...';

    let width = 0;
    const interval = setInterval(() => {
      width += 5;
      downloadProgress.style.width = `${width}%`;
      if (width >= 100) {
        clearInterval(interval);
        progressWrapper.classList.add('hidden');
        btnDownload.disabled = false;
        
        // Save mock caching key
        localStorage.setItem(storageKey, 'true');
        offlineStatus.textContent = 'Downloaded (Offline Ready)';
        btnDownload.querySelector('i').setAttribute('data-lucide', 'check');
        lucide.createIcons();
        alert('💾 Chapter cached successfully! Available for offline reading.');
      }
    }, 100);
  });

  // Initial draw
  renderCatalog();
});
