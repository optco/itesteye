(function() {
    function initUnifiedBar() {
        if (document.getElementById('pl-unified-bar')) return;
        if (!document.body) {
            console.error("Unified Bar: document.body is null.");
            return;
        }

        // Auto-load dependencies
        if (!document.querySelector('link[href*="font-awesome"]')) {
            const fa = document.createElement('link');
            fa.rel = 'stylesheet';
            fa.href = 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css';
            document.head.appendChild(fa);
        }
        if (!document.querySelector('link[href*="Sora"]')) {
            const sora = document.createElement('link');
            sora.rel = 'stylesheet';
            sora.href = 'https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700&display=swap';
            document.head.appendChild(sora);
        }

        const style = document.createElement('style');
        style.id = 'pl-unified-bar-styles';
        style.textContent = `
            :root {
                --pl-bar-height: 56px;
            }

            /* --- Bottom Bar Container (Instrument Panel Theme) --- */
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
                color: #eaf3ff;
                border-top: 1px solid rgba(130, 195, 255, 0.38);
                background:
                    radial-gradient(120% 90% at 100% 0%, rgba(25, 181, 230, 0.38), transparent 55%),
                    linear-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px) 0 0 / 28px 28px,
                    linear-gradient(90deg, rgba(255, 255, 255, 0.05) 1px, transparent 1px) 0 0 / 28px 28px,
                    linear-gradient(150deg, #0a2a66 0%, #1550c8 55%, #2b86f0 100%);
                box-shadow: 0 -10px 30px -15px rgba(20, 70, 200, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.35);
                -webkit-backdrop-filter: blur(16px) saturate(1.4);
                backdrop-filter: blur(16px) saturate(1.4);
                transform: translateY(100%);
                transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
            }
            #pl-unified-bar.show { transform: translateY(0); }

            /* --- Menu Button (Perfect Circle Orb) --- */
            #pl-menu-btn {
                width: 44px;
                height: 44px;
                padding: 0;                      /* Neutralizes global button padding */
                box-sizing: border-box;          /* Locks dimensions */
                line-height: 1;                  /* Prevents icon from stretching height */
                border-radius: 50%;
                border: 1px solid rgba(130, 195, 255, 0.38);
                background:
                    radial-gradient(120% 90% at 100% 0%, rgba(25, 181, 230, 0.5), transparent 60%),
                    linear-gradient(150deg, #0a2a66 0%, #1550c8 55%, #2b86f0 100%);
                color: #ffffff;
                box-shadow: 0 14px 30px -12px rgba(43, 108, 255, 0.8), inset 0 1px 0 rgba(255, 255, 255, 0.4);
                display: flex;
                align-items: center;
                justify-content: center;
                cursor: pointer;
                transition: transform 0.15s ease, box-shadow 0.2s ease, filter 0.2s ease;
                flex-shrink: 0;
                font-size: 1.1rem;
            }
            #pl-menu-btn:active {
                transform: scale(0.95);
                box-shadow: 0 8px 20px -10px rgba(43, 108, 255, 0.8), inset 0 1px 0 rgba(255, 255, 255, 0.4);
            }
            @media (hover: hover) {
                #pl-menu-btn:hover {
                    filter: brightness(1.1);
                    transform: translateY(-1px);
                }
            }
            #pl-menu-btn:focus-visible {
                outline: 3px solid rgba(25, 181, 230, 0.55);
                outline-offset: 2px;
            }

            /* --- Page Title & Right Side --- */
            #pl-title-link {
                flex: 1;
                min-width: 0;
                text-decoration: none;
                display: flex;
                align-items: center;
            }
            #pl-page-title {
                font-size: 15px;
                font-weight: 600;
                font-family: "Sora", system-ui, -apple-system, sans-serif;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                letter-spacing: -0.01em;
                color: #ffffff;
            }
            #pl-bar-right {
                display: flex;
                align-items: center;
                gap: 10px;
                font: 600 13px "Sora", system-ui, -apple-system, sans-serif;
                color: rgba(234, 243, 255, 0.85);
                white-space: nowrap;
                flex-shrink: 0;
            }
            #pl-visits { opacity: 0.7; }

            /* --- Dropdown Menu (Matching Instrument Panel) --- */
            #pl-menu-dropdown {
                position: fixed;
                bottom: calc(var(--pl-bar-height) + 12px + env(safe-area-inset-bottom, 0px));
                left: 16px;
                z-index: 99998;
                width: min(300px, calc(100vw - 32px));
                max-height: calc(100vh - 120px);
                overflow-y: auto;
                color: #eaf3ff;
                border: 1px solid rgba(130, 195, 255, 0.38);
                border-radius: 20px;
                padding: 8px;
                background:
                    radial-gradient(120% 90% at 100% 0%, rgba(25, 181, 230, 0.38), transparent 55%),
                    linear-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px) 0 0 / 28px 28px,
                    linear-gradient(90deg, rgba(255, 255, 255, 0.05) 1px, transparent 1px) 0 0 / 28px 28px,
                    linear-gradient(150deg, #0a2a66 0%, #1550c8 55%, #2b86f0 100%);
                box-shadow: 0 22px 44px -20px rgba(20, 70, 200, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.35);
                -webkit-backdrop-filter: blur(16px) saturate(1.4);
                backdrop-filter: blur(16px) saturate(1.4);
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

            .menu-links { display: flex; flex-direction: column; gap: 4px; }
            .menu-item {
                display: flex;
                align-items: center;
                gap: 12px;
                padding: 12px 14px;
                border-radius: 14px;
                color: #eaf3ff;
                text-decoration: none;
                font-family: "Sora", system-ui, -apple-system, sans-serif;
                font-size: 0.95rem;
                font-weight: 600;
                letter-spacing: -0.01em;
                transition: background 0.15s ease, color 0.15s ease, transform 0.1s ease;
            }
            .menu-item i {
                width: 1.4em;
                text-align: center;
                color: rgba(25, 181, 230, 0.9);
                transition: color 0.15s ease;
            }
            .menu-item:active {
                background: rgba(25, 181, 230, 0.24);
                transform: scale(0.97);
            }
            @media (hover: hover) {
                .menu-item:hover {
                    background: rgba(255, 255, 255, 0.12);
                    color: #ffffff;
                }
                .menu-item:hover i {
                    color: #ffffff;
                }
            }
        `;
        document.head.appendChild(style);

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
                <a class="menu-item" href="/" target="_self" rel="noopener noreferrer"><i class="fas fa-house" aria-hidden="true"></i> Home</a>
                <a class="menu-item" href="https://itesteye.com/about" target="_self" rel="noopener noreferrer"><i class="fa fa-user" aria-hidden="true"></i> Contact Me</a>
                <a class="menu-item" href="https://itesteye.com/downloader" target="_self" rel="noopener noreferrer"><i class="fa-solid fa-download"></i> Image Downloader</a>
                <a class="menu-item" href="https://gbps.me/" target="_self" rel="noopener noreferrer"><i class="fa-solid fa-cloud-moon"></i> 14 Days Weather</a>
                <a class="menu-item" href="https://gbps.me/more" target="_self" rel="noopener noreferrer"><i class="fas fa-gauge-high" aria-hidden="true"></i> Tools Home</a>
                <a class="menu-item" href="https://shamsi.co.za/ad" target="_self" rel="noopener noreferrer"><i class="fas fa-rectangle-ad" aria-hidden="true"></i> AdStudio</a>
                <a class="menu-item" href="https://itesteye.com" target="_self" rel="noopener noreferrer"><i class="fa fa-random" aria-hidden="true"></i> Specs ⇄ CL</a>
                <a class="menu-item" href="https://itesteye.com/chromia.html" target="_self" rel="noopener noreferrer"><i class="fas fa-swatchbook" aria-hidden="true"></i> Chromia</a>
                <a class="menu-item" href="https://akhtar.co.za/search" target="_self" rel="noopener noreferrer"><i class="fas fa-magnifying-glass" aria-hidden="true"></i> File Search</a>
                <a class="menu-item" href="https://akhtar.co.za/halal" target="_self" rel="noopener noreferrer"><i class="fas fa-moon" aria-hidden="true"></i> Halal Stay</a>
                <a class="menu-item" href="https://itesteye.com/invoice" target="_self" rel="noopener noreferrer"><i class="fas fa-file-invoice-dollar" aria-hidden="true"></i> Invoice Maker</a>
                <a class="menu-item" href="https://itesteye.com/letter" target="_self" rel="noopener noreferrer" title="A valid sick note must be issued and signed by a medical practitioner registered with the HPCSA"><i class="fas fa-file-pen" aria-hidden="true"></i> Letter Maker</a>
                <a class="menu-item" href="https://gbps.me/map" target="_self" rel="noopener noreferrer"><i class="fas fa-globe" aria-hidden="true"></i> Map Tool</a>
                <a class="menu-item" href="https://theattn.com" target="_self" rel="noopener noreferrer"><i class="fa-solid fa-newspaper" aria-hidden="true"></i> News</a>
                <a class="menu-item" href="https://amslergr.id/" target="_self" rel="noopener noreferrer"><i class="fas fa-eye" aria-hidden="true"></i> Optometry Charts</a>
                <a class="menu-item" href="https://itesteye.com/" target="_self" rel="noopener noreferrer"><i class="fas fa-eye" aria-hidden="true"></i> Optometry Tools</a>
                <a class="menu-item" href="https://itesteye.com/poster" target="_self" rel="noopener noreferrer"><i class="fas fa-image" aria-hidden="true"></i> Poster Maker</a>
                <a class="menu-item" href="https://itesteye.com/profit.html" target="_self" rel="noopener noreferrer"><i class="fas fa-chart-line" aria-hidden="true"></i> Profit Calculator</a>
                <a class="menu-item" href="https://shamsi.co.za" target="_self" rel="noopener noreferrer"><i class="fas fa-house-chimney" aria-hidden="true"></i> Properties</a>
                <a class="menu-item" href="https://itesteye.com/therapeutics" target="_self" rel="noopener noreferrer"><i class="fas fa-prescription-bottle-medical" aria-hidden="true"></i> Therapeutics</a>
            </div>
        `;
        document.body.appendChild(dropdown);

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
        document.addEventListener('click', (e) => {
            if (!dropdown.contains(e.target) && !menuBtn.contains(e.target)) closeMenu();
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') closeMenu();
        });
        dropdown.querySelectorAll('.menu-item').forEach(link => {
            link.addEventListener('click', function() {
                if (this.getAttribute('target') !== '_blank') closeMenu();
            });
        });

        // Expanded domain check to ensure counter works across all your properties
        const allowedDomains = /(^|\.)itesteye\.com$|(^|\.)gbps\.me$|(^|\.)theattn\.com$|(^|\.)akhtar\.co\.za$|(^|\.)shamsi\.co\.za$|(^|\.)amslergr\.id$/;
        if (allowedDomains.test(location.hostname)) {
            const COUNTER_URL = 'https://counter.tan360.workers.dev/';
            const counterEl = document.getElementById('pl-visits');
            const page = location.pathname;
            let isNew = false;
            try {
                const k = 'pv:' + page;
                if (!sessionStorage.getItem(k)) { sessionStorage.setItem(k, '1'); isNew = true; }
            } catch (e) {}
            fetch(COUNTER_URL + '?p=' + encodeURIComponent(page), { method: isNew ? 'POST' : 'GET' })
                .then(r => r.json())
                .then(d => { if (typeof d.n === 'number') counterEl.textContent = d.n.toLocaleString('en-ZA') + ' visits'; })
                .catch(() => {});
        }

        requestAnimationFrame(() => {
            requestAnimationFrame(() => { bar.classList.add('show'); });
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initUnifiedBar);
    } else {
        initUnifiedBar();
    }
})();
