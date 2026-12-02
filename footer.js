(function() {
    function initUnifiedBar() {
        // 1. Prevent duplicate injection
        if (document.getElementById('pl-unified-bar')) {
            return;
        }

        // 2. Auto-load dependencies
        if (!document.querySelector('link[href*="font-awesome"]')) {
            const fa = document.createElement('link');
            fa.rel = 'stylesheet';
            fa.href = 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css';
            document.head.appendChild(fa);
        }

        if (!document.querySelector('link[href*="Barlow+Condensed"]')) {
            const bf = document.createElement('link');
            bf.rel = 'stylesheet';
            bf.href = 'https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400;600;700&display=swap';
            document.head.appendChild(bf);
        }

        // 3. Inject Unified CSS
        const style = document.createElement('style');
        style.id = 'pl-unified-bar-styles';
        style.textContent = `
            :root {
                --pl-bar-height: 56px;
                --pl-glass-bg: display: inline-flex;align-items: center;gap: 8px;border: 0;padding: 10px 20px;color: #fff;background: linear-gradient(135deg, var(--accent), var(--accent-2));box-shadow: 0 10px 24px -10px rgba(43, 108, 255, 0.75);
                --pl-glass-border: rgba(255, 255, 255, 0.45);
                --pl-glass-shadow: 0 -4px 24px rgba(0, 0, 0, 0.08);
                --pl-text: #111111;
                --pl-tint: rgba(2, 132, 199, 0.15);
                --pl-tint-strong: rgba(2, 132, 199, 0.25);
                --pl-accent: #2b6cff;
            }
            @media (prefers-color-scheme: dark) {
                :root {
                    --pl-glass-bg: rgba(24, 34, 43, 0.65);
                    --pl-glass-border: rgba(255, 255, 255, 0.1);
                    --pl-glass-shadow: 0 -4px 24px rgba(0, 0, 0, 0.4);
                    --pl-text: #e2e8f0;
                    --pl-tint: rgba(53, 183, 194, 0.2);
                    --pl-tint-strong: rgba(53, 183, 194, 0.35);
                    --pl-accent: #67d3dc;
                }
            }
            :root[data-theme="dark"] {
                --pl-glass-bg: rgba(24, 34, 43, 0.65);
                --pl-glass-border: rgba(255, 255, 255, 0.1);
                --pl-glass-shadow: 0 -4px 24px rgba(0, 0, 0, 0.4);
                --pl-text: #e2e8f0;
                --pl-tint: rgba(53, 183, 194, 0.2);
                --pl-tint-strong: rgba(53, 183, 194, 0.35);
                --pl-accent: #67d3dc;
            }

            /* --- Bottom Bar Container --- */
            #pl-unified-bar {
                position: fixed;
                bottom: 0;
                left: 0;
                right: 0;
                height: calc(var(--pl-bar-height) + env(safe-area-inset-bottom, 0px));
                padding: 0 16px env(safe-area-inset-bottom, 0px);
                box-sizing: border-box;
                z-index: 99999;
                display: flex;
                align-items: center;
                gap: 12px;
                background: var(--pl-glass-bg);
                -webkit-backdrop-filter: blur(14px) saturate(160%);
                backdrop-filter: blur(14px) saturate(160%);
                border-top: 1px solid var(--pl-glass-border);
                box-shadow: var(--pl-glass-shadow);
                transform: translateY(100%);
                transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
            }
            #pl-unified-bar.show {
                transform: translateY(0);
            }

            /* --- Menu Button (Bottom Left, integrated) --- */
            #pl-menu-btn {
                width: 40px;
                height: 40px;
                border-radius: 50%;
                border: 1px solid var(--pl-glass-border);
                background: var(--pl-glass-bg);
                -webkit-backdrop-filter: blur(14px) saturate(160%);
                backdrop-filter: blur(14px) saturate(160%);
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
                color: var(--pl-text);
                display: flex;
                align-items: center;
                justify-content: center;
                cursor: pointer;
                transition: transform 0.15s, background 0.15s;
                flex-shrink: 0;
                font-size: 1.1rem;
            }
            #pl-menu-btn:active {
                background: var(--pl-tint-strong);
                transform: scale(0.92);
            }
            @media (hover: hover) {
                #pl-menu-btn:hover { background: var(--pl-tint); }
            }
            #pl-menu-btn:focus-visible {
                outline: 2px solid var(--pl-accent);
                outline-offset: 2px;
            }

            /* --- Page Title Link --- */
            #pl-title-link {
                flex: 1;
                min-width: 0;
                text-decoration: none;
                color: var(--pl-text);
                display: flex;
                align-items: center;
            }
            #pl-page-title {
                font-size: 15px;
                font-weight: 600;
                font-family: "Barlow Condensed", sans-serif;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                letter-spacing: 0.02em;
            }

            /* --- Right Side (Copyright + Counter) --- */
            #pl-bar-right {
                display: flex;
                align-items: center;
                gap: 10px;
                font: 600 13px "Barlow Condensed", sans-serif;
                color: var(--pl-text);
                opacity: 0.85;
                white-space: nowrap;
                flex-shrink: 0;
            }
            #pl-visits {
                opacity: 0.7;
            }

            /* --- Dropdown Menu (Opens Upwards) --- */
            #pl-menu-dropdown {
                position: fixed;
                bottom: calc(var(--pl-bar-height) + 12px + env(safe-area-inset-bottom, 0px));
                left: 16px;
                z-index: 99998;
                width: min(300px, calc(100vw - 32px));
                max-height: calc(100vh - 120px);
                overflow-y: auto;
                background: var(--pl-glass-bg);
                -webkit-backdrop-filter: blur(14px) saturate(160%);
                backdrop-filter: blur(14px) saturate(160%);
                border: 1px solid var(--pl-glass-border);
                border-radius: 16px;
                padding: 8px;
                box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
                opacity: 0;
                visibility: hidden;
                transform: translateY(8px);
                transition: opacity 0.15s, transform 0.15s, visibility 0.15s;
            }
            #pl-menu-dropdown.active {
                opacity: 1;
                visibility: visible;
                transform: translateY(0);
            }

            @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
                #pl-unified-bar, #pl-menu-btn, #pl-menu-dropdown {
                    background: var(--pl-glass-bg);
                    border-color: var(--pl-glass-border);
                }
            }

            .menu-links {
                display: flex;
                flex-direction: column;
                gap: 4px;
            }
            .menu-item {
                display: flex;
                align-items: center;
                gap: 12px;
                padding: 12px 14px;
                border-radius: 10px;
                color: var(--pl-text);
                text-decoration: none;
                font-family: 'Barlow Condensed', sans-serif;
                font-size: 1.05rem;
                font-weight: 600;
                letter-spacing: 0.03em;
                text-transform: uppercase;
                transition: background 0.15s;
            }
            .menu-item i {
                width: 1.4em;
                text-align: center;
                color: var(--pl-accent);
            }
            .menu-item:active { background: var(--pl-tint-strong); }
            @media (hover: hover) {
                .menu-item:hover { background: var(--pl-tint); }
            }
        `;
        document.head.appendChild(style);

        // 4. Inject HTML
        const rawTitle = document.title || (document.querySelector('title') ? document.querySelector('title').textContent : '');
        const cleanTitle = rawTitle.trim();
        const pageTitle = cleanTitle || window.location.pathname.split('/').pop().replace('.html', '') || 'Home';

        document.body.style.paddingBottom = 'calc(56px + env(safe-area-inset-bottom, 0px))';

        const bar = document.createElement('div');
        bar.id = 'pl-unified-bar';
        bar.innerHTML = `
            <button id="pl-menu-btn" aria-label="Toggle menu" aria-expanded="false">
                <i class="fas fa-bars"></i>
            </button>
            <a href="/" id="pl-title-link" title="Go to Home">
                <span id="pl-page-title">${pageTitle}</span>
            </a>
            <div id="pl-bar-right">
                <span id="pl-copyright">&copy; 2026 iTestEye.com</span>
                <span id="pl-visits"></span>
            </div>
        `;
        document.body.appendChild(bar);

        const dropdown = document.createElement('div');
        dropdown.id = 'pl-menu-dropdown';
        dropdown.className = 'hamburger-menu';
        dropdown.innerHTML = `
            <div class="menu-links">
                <a class="menu-item" href="/" target="_self" rel="noopener noreferrer">
                    <i class="fas fa-house" aria-hidden="true"></i> Home
                </a>
                <a class="menu-item" href="https://itesteye.com/about" target="_self" rel="noopener noreferrer">
                    <i class="fa fa-user" aria-hidden="true"></i> Contact Me
                </a>
                <a class="menu-item" href="https://itesteye.com/downloader" target="_self" rel="noopener noreferrer">
                    <i class="fa-solid fa-download"></i> Image Downloader
                </a>
                <a class="menu-item" href="https://gbps.me/" target="_self" rel="noopener noreferrer">
                    <i class="fa-solid fa-cloud-moon"></i> 14 Days Weather
                </a>
                <a class="menu-item" href="https://gbps.me/more" target="_self" rel="noopener noreferrer">
                    <i class="fas fa-gauge-high" aria-hidden="true"></i> Tools Home
                </a>
                <a class="menu-item" href="https://shamsi.co.za/ad" target="_self" rel="noopener noreferrer">
                    <i class="fas fa-rectangle-ad" aria-hidden="true"></i> AdStudio
                </a>
                <a class="menu-item" href="https://itesteye.com" target="_self" rel="noopener noreferrer">
                    <i class="fa fa-random" aria-hidden="true"></i> Specs ⇄ CL
                </a>
                <a class="menu-item" href="https://itesteye.com/chromia.html" target="_self" rel="noopener noreferrer">
                    <i class="fas fa-swatchbook" aria-hidden="true"></i> Chromia
                </a>
                <a class="menu-item" href="https://akhtar.co.za/search" target="_self" rel="noopener noreferrer">
                    <i class="fas fa-magnifying-glass" aria-hidden="true"></i> File Search
                </a>
                <a class="menu-item" href="https://akhtar.co.za/halal" target="_self" rel="noopener noreferrer">
                    <i class="fas fa-moon" aria-hidden="true"></i> Halal Stay
                </a>
                <a class="menu-item" href="https://itesteye.com/invoice" target="_self" rel="noopener noreferrer">
                    <i class="fas fa-file-invoice-dollar" aria-hidden="true"></i> Invoice Maker
                </a>
                <a class="menu-item" href="https://itesteye.com/letter" target="_self" rel="noopener noreferrer" title="A valid sick note must be issued and signed by a medical practitioner registered with the HPCSA">
                    <i class="fas fa-file-pen" aria-hidden="true"></i> Letter Maker
                </a>
                <a class="menu-item" href="https://gbps.me/map" target="_self" rel="noopener noreferrer">
                    <i class="fas fa-globe" aria-hidden="true"></i> Map Tool
                </a>
                <a class="menu-item" href="https://theattn.com" target="_self" rel="noopener noreferrer">
                    <i class="fa-solid fa-newspaper" aria-hidden="true"></i> News
                </a>
                <a class="menu-item" href="https://amslergr.id/" target="_self" rel="noopener noreferrer">
                    <i class="fas fa-eye" aria-hidden="true"></i> Optometry Charts
                </a>
                <a class="menu-item" href="https://itesteye.com/" target="_self" rel="noopener noreferrer">
                    <i class="fas fa-eye" aria-hidden="true"></i> Optometry Tools
                </a>
                <a class="menu-item" href="https://itesteye.com/poster" target="_self" rel="noopener noreferrer">
                    <i class="fas fa-image" aria-hidden="true"></i> Poster Maker
                </a>
                <a class="menu-item" href="https://itesteye.com/profit.html" target="_self" rel="noopener noreferrer">
                    <i class="fas fa-chart-line" aria-hidden="true"></i> Profit Calculator
                </a>
                <a class="menu-item" href="https://shamsi.co.za" target="_self" rel="noopener noreferrer">
                    <i class="fas fa-house-chimney" aria-hidden="true"></i> Properties
                </a>
                <a class="menu-item" href="https://itesteye.com/therapeutics" target="_self" rel="noopener noreferrer">
                    <i class="fas fa-prescription-bottle-medical" aria-hidden="true"></i> Therapeutics
                </a>
            </div>
        `;
        document.body.appendChild(dropdown);

        // 5. Logic & Event Listeners
        const menuBtn = document.getElementById('pl-menu-btn');
        const menuIcon = menuBtn.querySelector('i');

        function closeMenu() {
            dropdown.classList.remove('active');
            menuBtn.setAttribute('aria-expanded', 'false');
            menuIcon.className = 'fas fa-bars';
        }

        function toggleMenu(e) {
            if (e) e.stopPropagation();
            const isActive = dropdown.classList.toggle('active');
            menuBtn.setAttribute('aria-expanded', isActive);
            menuIcon.className = isActive ? 'fas fa-times' : 'fas fa-bars';
        }

        menuBtn.addEventListener('click', toggleMenu);

        document.addEventListener('click', function(e) {
            if (!dropdown.contains(e.target) && !menuBtn.contains(e.target)) {
                closeMenu();
            }
        });

        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') closeMenu();
        });

        dropdown.querySelectorAll('.menu-item').forEach(link => {
            link.addEventListener('click', function() {
                if (this.getAttribute('target') !== '_blank') {
                    closeMenu();
                }
            });
        });

        // 6. Visit Counter (Domain Restricted)
        if (/(^|\.)itesteye\.com$/.test(location.hostname)) {
            const COUNTER_URL = 'https://counter.tan360.workers.dev/';
            const counterEl = document.getElementById('pl-visits');
            const page = location.pathname;
            let isNew = false;
            
            try {
                const k = 'pv:' + page;
                if (!sessionStorage.getItem(k)) { 
                    sessionStorage.setItem(k, '1'); 
                    isNew = true; 
                }
            } catch (e) {}

            fetch(COUNTER_URL + '?p=' + encodeURIComponent(page), { method: isNew ? 'POST' : 'GET' })
                .then(r => r.json())
                .then(d => {
                    if (typeof d.n === 'number') {
                        counterEl.textContent = d.n.toLocaleString('en-ZA') + ' visits';
                    }
                })
                .catch(() => {});
        }

        // 7. Reveal Animation
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                bar.classList.add('show');
            });
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initUnifiedBar);
    } else {
        initUnifiedBar();
    }
})();
