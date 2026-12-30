/* =====================================================================
   SHARED TOP NAVIGATION — iTestEye
   Renders the same compact button bar across all active pages.
   ===================================================================== */
(function () {
  "use strict";

  var NAV_ITEMS = [
    { href: "index.html", label: "Calculator", match: ["", "index.html", "index"] },
    { href: "tools.html", label: "Tools", match: ["tools.html", "tools"] },
    { href: "more.html", label: "Reference", match: ["more.html", "more"] },
    { href: "codes.html", label: "Tariffs", match: ["codes.html", "codes"] },
    { href: "therapeutics.html", label: "Therapeutics", match: ["therapeutics.html", "therapeutics"] },
    { href: "letter.html", label: "Letter", match: ["letter.html", "letter"] },
    { href: "outlook.html", label: "AI Outlook", match: ["outlook.html", "outlook"] },
    { href: "about.html", label: "About", match: ["about.html", "about"] }
  ];

  function currentSegment() {
    var path = window.location.pathname || "/";
    var parts = path.split("/");
    return (parts[parts.length - 1] || "").toLowerCase();
  }

  function buildNav() {
    var seg = currentSegment();
    var nav = document.createElement("nav");
    nav.className = "site-nav";
    nav.setAttribute("aria-label", "Site navigation");

    for (var i = 0; i < NAV_ITEMS.length; i++) {
      var item = NAV_ITEMS[i];
      var link = document.createElement("a");
      link.className = "site-nav-btn";
      link.href = item.href;
      link.textContent = item.label;

      if (item.match.indexOf(seg) !== -1) {
        link.classList.add("is-active");
        link.setAttribute("aria-current", "page");
      }

      nav.appendChild(link);
    }

    return nav;
  }

  function mount() {
    var target = document.getElementById("site-nav");
    if (target) {
      if (target.querySelector(".site-nav")) return;
      target.appendChild(buildNav());
      return;
    }

    if (document.querySelector(".site-nav")) return;
    var container = document.querySelector("main") || document.body;
    if (container) {
      container.insertBefore(buildNav(), container.firstChild);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount, { once: true });
  } else {
    mount();
  }
})();
