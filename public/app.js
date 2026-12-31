/**
 * Office Form Yayasan — Logika Antarmuka (Vanilla JavaScript)
 * Tanpa backend, database, login, atau dependensi eksternal.
 */

(function () {
  "use strict";

  const config = window.PORTAL_CONFIG || {};

  // ---- Utilitas Tautan Aman & Konversi Otomatis Google Docs/Drive ----

  function normalizeUrl(raw) {
    if (typeof raw !== "string") return "";
    const trimmed = raw.trim();
    if (!trimmed) return "";
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    return "";
  }

  function extractGoogleDocId(url) {
    const match = url.match(/docs\.google\.com\/document\/d\/([a-zA-Z0-9_-]+)/i);
    return match ? match[1] : null;
  }

  function extractGoogleDriveFileId(url) {
    const fileMatch = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i);
    if (fileMatch) return fileMatch[1];
    const openMatch = url.match(/drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/i);
    if (openMatch) return openMatch[1];
    return null;
  }

  function isGoogleDriveFolder(url) {
    return /drive\.google\.com\/drive\/(?:u\/\d+\/)?folders\//i.test(url);
  }

  function isGoogleDriveSearch(url) {
    return /drive\.google\.com\/drive\/(?:u\/\d+\/)?search/i.test(url);
  }

  function resolveDownloadInfo(item) {
    const viewUrl = normalizeUrl(item.url);
    const manualDownload = normalizeUrl(item.downloadUrl);

    if (manualDownload) {
      return {
        url: manualDownload,
        kind: "custom",
        label: "Tautan unduhan langsung",
      };
    }

    if (!viewUrl) {
      return { url: "", kind: "none", label: "Belum tersedia" };
    }

    const docId = extractGoogleDocId(viewUrl);
    if (docId) {
      return {
        url: "https://docs.google.com/document/d/" + docId + "/export?format=docx",
        kind: "docx",
        label: "Google Docs · Unduh .docx otomatis",
      };
    }

    const driveFileId = extractGoogleDriveFileId(viewUrl);
    if (driveFileId) {
      return {
        url: "https://drive.google.com/uc?export=download&id=" + driveFileId,
        kind: "drive-file",
        label: "File Google Drive",
      };
    }

    if (isGoogleDriveFolder(viewUrl)) {
      return {
        url: viewUrl,
        kind: "drive-folder",
        label: "Folder Google Drive",
      };
    }

    if (isGoogleDriveSearch(viewUrl)) {
      return {
        url: viewUrl,
        kind: "drive-search",
        label: "Pencarian Google Drive · Pilih dokumen lalu unduh",
      };
    }

    return {
      url: viewUrl,
      kind: "external",
      label: "Tautan dokumen",
    };
  }

  function formatIndex(index) {
    return String(index + 1).padStart(2, "0");
  }

  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text == null ? "" : String(text);
    return div.innerHTML;
  }

  // ---- Ikon SVG Ringan (Hanya untuk Affordance Fungsional) ----

  const ICONS = {
    external:
      '<svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3h7v7"/><path d="M10 14 21 3"/><path d="M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5"/></svg>',
    download:
      '<svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    arrowUpRight:
      '<svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/></svg>',
  };

  // ---- State Tab & Filter ----

  const TAB_ORDER = ["peraturan", "review", "office-form"];
  const HASH_TO_TAB = {
    "#peraturan": "peraturan",
    "#review": "review",
    "#office-form": "office-form",
  };

  let activeTab = HASH_TO_TAB[window.location.hash] || "peraturan";
  let activeReviewFilter = "all";

  // ---- RenderIdentitas Header & Footer ----

  function applyIdentity() {
    const portalTitle = config.portalTitle || "Yayasan Kasih Yang Utama";
    const foundationName = config.foundationName || "Office Form Yayasan";
    const logoPath = config.logoPath || "./logo.png";

    document.title = portalTitle;

    const brandTitleEl = document.getElementById("brand-title");
    if (brandTitleEl) brandTitleEl.textContent = portalTitle;

    const kickerEl = document.getElementById("foundation-kicker");
    if (kickerEl) kickerEl.textContent = foundationName;

    const footerCopyEl = document.getElementById("footer-copy");
    if (footerCopyEl) {
      footerCopyEl.textContent = "© " + portalTitle + " · " + foundationName;
    }

    const footerNoteEl = document.getElementById("footer-note");
    if (footerNoteEl && config.footerNote) {
      footerNoteEl.textContent = config.footerNote;
    }

    const logoImg = document.getElementById("brand-logo-img");
    const logoFallback = document.getElementById("brand-logo-fallback");
    if (logoImg && logoFallback) {
      logoImg.alt = portalTitle;
      logoFallback.textContent = portalTitle;
      logoImg.addEventListener("error", function () {
        logoImg.hidden = true;
        logoFallback.hidden = false;
      });
      logoImg.src = logoPath;
    }
  }

  // ---- Render Tab 1: Peraturan Yayasan ----

  function renderPeraturan() {
    const section = config.peraturan || { items: [] };
    const items = Array.isArray(section.items) ? section.items : [];
    const availableCount = items.filter((item) => Boolean(normalizeUrl(item.url))).length;

    const metaParts = [items.length + " Dokumen"];
    if (items.length > availableCount) {
      metaParts.push(items.length - availableCount + " Belum tersedia");
    }

    const listHtml = items
      .map(function (item, idx) {
        const viewUrl = normalizeUrl(item.url);
        const dlInfo = resolveDownloadInfo(item);
        const isAvailable = Boolean(viewUrl);
        const noteText =
          item.note ||
          (isAvailable && dlInfo.kind === "drive-folder"
            ? "Pilih berkas di dalam folder Google Drive untuk mengunduh."
            : "");

        const actionsHtml = isAvailable
          ? '<a class="btn btn-secondary" href="' +
            escapeHtml(viewUrl) +
            '" target="_blank" rel="noopener noreferrer">' +
            ICONS.external +
            "<span>Lihat</span></a>" +
            '<a class="btn btn-primary" href="' +
            escapeHtml(dlInfo.url) +
            '" target="_blank" rel="noopener noreferrer">' +
            ICONS.download +
            "<span>Download</span></a>"
          : '<span class="status-unavailable">Belum tersedia</span>';

        return (
          '<article class="doc-card">' +
          '<div class="doc-body">' +
          '<div class="doc-meta">' +
          '<span class="tabular">' +
          formatIndex(idx) +
          "</span>" +
          '<span class="sep" aria-hidden="true">·</span>' +
          "<span>" +
          escapeHtml(isAvailable ? dlInfo.label : "Menunggu tautan") +
          "</span>" +
          "</div>" +
          '<h2 class="doc-title">' +
          escapeHtml(item.title || "Dokumen Peraturan") +
          "</h2>" +
          (item.description
            ? '<p class="doc-desc">' + escapeHtml(item.description) + "</p>"
            : "") +
          (noteText && isAvailable
            ? '<p class="doc-note">' + escapeHtml(noteText) + "</p>"
            : "") +
          "</div>" +
          '<div class="doc-actions">' +
          actionsHtml +
          "</div>" +
          "</article>"
        );
      })
      .join("");

    return {
      heading: section.heading || "Peraturan Yayasan",
      description:
        section.description ||
        "Kumpulan peraturan dan kebijakan resmi Yayasan Kasih Yang Utama.",
      metaText: metaParts.join(" · "),
      contentHtml:
        '<div class="doc-list">' +
        (listHtml || '<p class="empty-state">Belum ada dokumen peraturan yang ditambahkan.</p>') +
        "</div>",
    };
  }

  // ---- Render Tab 2: Review Form ----

  function renderReviewForms() {
    const section = config.reviewForms || { categories: [] };
    const categories = Array.isArray(section.categories) ? section.categories : [];

    let totalBranches = 0;
    let availableBranches = 0;
    categories.forEach(function (cat) {
      const branches = Array.isArray(cat.branches) ? cat.branches : [];
      totalBranches += branches.length;
      availableBranches += branches.filter(function (b) {
        return Boolean(normalizeUrl(b.url));
      }).length;
    });

    const filteredCategories =
      activeReviewFilter === "all"
        ? categories
        : categories.filter(function (cat) {
            return cat.id === activeReviewFilter;
          });

    const filterButtonsHtml =
      '<div class="segmented-filter" role="group" aria-label="Saring kategori Review Form">' +
      '<button type="button" class="seg-btn' +
      (activeReviewFilter === "all" ? " is-active" : "") +
      '" data-review-filter="all" aria-pressed="' +
      (activeReviewFilter === "all") +
      '">Semua</button>' +
      categories
        .map(function (cat) {
          const isActive = activeReviewFilter === cat.id;
          return (
            '<button type="button" class="seg-btn' +
            (isActive ? " is-active" : "") +
            '" data-review-filter="' +
            escapeHtml(cat.id) +
            '" aria-pressed="' +
            isActive +
            '">' +
            escapeHtml(cat.title) +
            "</button>"
          );
        })
        .join("") +
      "</div>";

    const groupsHtml = filteredCategories
      .map(function (cat, catIndex) {
        const displayIndex =
          activeReviewFilter === "all"
            ? catIndex
            : categories.findIndex(function (c) {
                return c.id === cat.id;
              });
        const branches = Array.isArray(cat.branches) ? cat.branches : [];
        const readyCount = branches.filter(function (b) {
          return Boolean(normalizeUrl(b.url));
        }).length;

        const branchCards = branches
          .map(function (branch) {
            const url = normalizeUrl(branch.url);
            if (url) {
              return (
                '<a class="branch-card is-available" href="' +
                escapeHtml(url) +
                '" target="_blank" rel="noopener noreferrer">' +
                '<div class="branch-info">' +
                '<span class="branch-name">' +
                escapeHtml(branch.name) +
                "</span>" +
                '<span class="branch-meta">Google Form · Tab baru</span>' +
                "</div>" +
                '<span class="branch-action">' +
                "<span>Buka</span>" +
                ICONS.arrowUpRight +
                "</span>" +
                "</a>"
              );
            }
            return (
              '<div class="branch-card is-unavailable" aria-disabled="true">' +
              '<div class="branch-info">' +
              '<span class="branch-name">' +
              escapeHtml(branch.name) +
              "</span>" +
              '<span class="branch-meta status-unavailable">Belum tersedia</span>' +
              "</div>" +
              "</div>"
            );
          })
          .join("");

        return (
          '<section class="review-group" aria-labelledby="cat-title-' +
          escapeHtml(cat.id) +
          '">' +
          '<div class="group-header">' +
          "<div>" +
          '<h2 class="group-title" id="cat-title-' +
          escapeHtml(cat.id) +
          '">' +
          '<span class="group-num tabular">' +
          formatIndex(displayIndex >= 0 ? displayIndex : catIndex) +
          ".</span> " +
          escapeHtml(cat.title) +
          "</h2>" +
          (cat.description
            ? '<p class="group-desc">' + escapeHtml(cat.description) + "</p>"
            : "") +
          "</div>" +
          '<span class="group-count tabular">' +
          readyCount +
          " dari " +
          branches.length +
          " cabang tersedia</span>" +
          "</div>" +
          '<div class="branch-grid">' +
          branchCards +
          "</div>" +
          "</section>"
        );
      })
      .join("");

    return {
      heading: section.heading || "Review Form",
      description:
        section.description ||
        "Pilih jenis evaluasi dan cabang Anda. Setiap formulir terbuka di tab baru.",
      metaText: availableBranches + " dari " + totalBranches + " Formulir tersedia",
      contentHtml:
        '<div class="review-toolbar">' +
        filterButtonsHtml +
        "</div>" +
        '<div class="review-groups">' +
        groupsHtml +
        "</div>",
    };
  }

  // ---- Render Tab 3: Office Form ----

  function renderOfficeForms() {
    const section = config.officeForms || { items: [] };
    const items = Array.isArray(section.items) ? section.items : [];
    const availableCount = items.filter(function (item) {
      return Boolean(normalizeUrl(item.url));
    }).length;

    const listHtml = items
      .map(function (item, idx) {
        const viewUrl = normalizeUrl(item.url);
        const dlInfo = resolveDownloadInfo(item);
        const isAvailable = Boolean(viewUrl);

        const actionsHtml = isAvailable
          ? '<a class="btn btn-secondary" href="' +
            escapeHtml(viewUrl) +
            '" target="_blank" rel="noopener noreferrer">' +
            ICONS.external +
            "<span>Lihat</span></a>" +
            '<a class="btn btn-primary" href="' +
            escapeHtml(dlInfo.url) +
            '" target="_blank" rel="noopener noreferrer">' +
            ICONS.download +
            "<span>Download Word</span></a>"
          : '<span class="status-unavailable">Belum tersedia</span>';

        return (
          '<article class="doc-row' +
          (isAvailable ? "" : " is-unavailable") +
          '">' +
          '<div class="doc-body">' +
          '<div class="doc-meta">' +
          '<span class="tabular">' +
          formatIndex(idx) +
          "</span>" +
          '<span class="sep" aria-hidden="true">·</span>' +
          "<span>" +
          escapeHtml(isAvailable ? dlInfo.label : "Menunggu tautan Google Docs") +
          "</span>" +
          "</div>" +
          '<h2 class="doc-title">' +
          escapeHtml(item.title || "Formulir Kantor") +
          "</h2>" +
          (item.description
            ? '<p class="doc-desc">' + escapeHtml(item.description) + "</p>"
            : "") +
          "</div>" +
          '<div class="doc-actions">' +
          actionsHtml +
          "</div>" +
          "</article>"
        );
      })
      .join("");

    return {
      heading: section.heading || "Office Form",
      description:
        section.description ||
        "Formulir administrasi kantor yang dapat dilihat atau diunduh dalam format Word.",
      metaText: availableCount + " dari " + items.length + " Formulir tersedia",
      contentHtml:
        '<div class="doc-ledger">' +
        (listHtml || '<p class="empty-state">Belum ada formulir kantor yang ditambahkan.</p>') +
        "</div>" +
        '<p class="panel-footnote">Untuk tautan Google Docs, tombol Download Word secara otomatis mengunduh dokumen dalam format .docx.</p>',
    };
  }

  // ---- Pembaruan Tampilan Utama ----

  function renderActiveTab(options) {
    const panelEl = document.getElementById("tab-panel");
    const headingEl = document.getElementById("page-heading");
    const descEl = document.getElementById("page-description");
    const metaEl = document.getElementById("page-meta");
    if (!panelEl || !headingEl || !descEl || !metaEl) return;

    let view;
    if (activeTab === "review") {
      view = renderReviewForms();
    } else if (activeTab === "office-form") {
      view = renderOfficeForms();
    } else {
      view = renderPeraturan();
    }

    headingEl.textContent = view.heading;
    descEl.textContent = view.description;
    metaEl.textContent = view.metaText;
    panelEl.innerHTML = view.contentHtml;
    panelEl.setAttribute("aria-labelledby", "tab-" + activeTab);

    // Perbarui status tombol navigasi
    const tabButtons = document.querySelectorAll("[data-tab]");
    tabButtons.forEach(function (btn) {
      const isSelected = btn.getAttribute("data-tab") === activeTab;
      btn.setAttribute("aria-selected", String(isSelected));
      btn.setAttribute("tabindex", isSelected ? "0" : "-1");
      btn.classList.toggle("is-active", isSelected);
    });

    // Pasang listener pada tombol filter Review Form jika ada
    const filterButtons = panelEl.querySelectorAll("[data-review-filter]");
    filterButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const nextFilter = btn.getAttribute("data-review-filter") || "all";
        if (nextFilter !== activeReviewFilter) {
          activeReviewFilter = nextFilter;
          renderActiveTab({ animate: false });
        }
      });
    });

    // Animasi transisi ringan hanya saat berpindah tab utama
    if (options && options.animate) {
      panelEl.classList.remove("is-entering");
      void panelEl.offsetWidth;
      panelEl.classList.add("is-entering");
    }
  }

  function switchTab(nextTab, updateHash) {
    if (TAB_ORDER.indexOf(nextTab) === -1) return;
    activeTab = nextTab;
    if (updateHash) {
      history.replaceState(null, "", "#" + nextTab);
    }
    renderActiveTab({ animate: true });
  }

  function bindNavigation() {
    const tablist = document.querySelector('[role="tablist"]');
    const tabButtons = document.querySelectorAll("[data-tab]");

    tabButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        switchTab(btn.getAttribute("data-tab"), true);
      });
    });

    if (tablist) {
      tablist.addEventListener("keydown", function (event) {
        const currentIndex = TAB_ORDER.indexOf(activeTab);
        let targetIndex = -1;
        if (event.key === "ArrowRight") {
          targetIndex = (currentIndex + 1) % TAB_ORDER.length;
        } else if (event.key === "ArrowLeft") {
          targetIndex = (currentIndex - 1 + TAB_ORDER.length) % TAB_ORDER.length;
        } else if (event.key === "Home") {
          targetIndex = 0;
        } else if (event.key === "End") {
          targetIndex = TAB_ORDER.length - 1;
        }
        if (targetIndex >= 0) {
          event.preventDefault();
          const nextTab = TAB_ORDER[targetIndex];
          switchTab(nextTab, true);
          const nextBtn = document.getElementById("tab-" + nextTab);
          if (nextBtn) nextBtn.focus();
        }
      });
    }

    window.addEventListener("hashchange", function () {
      const fromHash = HASH_TO_TAB[window.location.hash];
      if (fromHash && fromHash !== activeTab) {
        switchTab(fromHash, false);
      }
    });
  }

  // ---- Dialog Panduan ----

  function bindGuideDialog() {
    const openBtn = document.getElementById("open-guide-btn");
    const closeBtn = document.getElementById("close-guide-btn");
    const dialog = document.getElementById("guide-dialog");
    if (!openBtn || !dialog) return;

    openBtn.addEventListener("click", function () {
      if (typeof dialog.showModal === "function") {
        dialog.showModal();
      } else {
        dialog.setAttribute("open", "");
      }
    });

    if (closeBtn) {
      closeBtn.addEventListener("click", function () {
        if (typeof dialog.close === "function") {
          dialog.close();
        } else {
          dialog.removeAttribute("open");
        }
      });
    }

    dialog.addEventListener("click", function (event) {
      if (event.target === dialog && typeof dialog.close === "function") {
        dialog.close();
      }
    });
  }

  // ---- Inisialisasi ----

  document.addEventListener("DOMContentLoaded", function () {
    applyIdentity();
    bindNavigation();
    bindGuideDialog();
    renderActiveTab({ animate: false });
  });
})();
