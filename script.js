// ==========================================
// DEFAULT TEMPLATE VALUES
// ==========================================
const DEFAULTS = {
    // Agreement Info
    agreement_number: "45",
    agreement_day: "12",
    agreement_month: "mart",
    agreement_year: "2026",
    agreement_location: "Каттақўрғон тумани",
    
    // Contract Info
    title_date: "2022 йил “12” mart",
    title_number: "142364/123-22",
    body_date: "02-22-2023",
    body_number: "550596/123-23",
    sync_contracts: true,

    // Tenant Info
    tenant_name: "TURSUNOV ULUG‘BEK SIROJIDDINOVICH",
    tenant_district: "Каттақўрғон тумани",
    tenant_mfy: "Tarnov",
    tenant_village: "Tarnov",
    tenant_passport_series: "AD 2507672",
    tenant_passport_date: "06.02.2023",
    tenant_passport_authority: "Каттақўрғон тумани ИИБ томонидан",
    tenant_region: "Самарқанд вилояти",
    tenant_pinfl: "32401886060015",

    // Landlord Info
    landlord_title: "Каттақўрғон туман (шаҳар) ҳокими",
    landlord_name: "Насриддинов Жамшид Тулкинович",

    // Registration Info
    reg_number: "12-B",
    reg_date: "24 iyun",
    reg_year: "2026",
    cadastre_employee: "Ф.Ибрагимов"
};

// ==========================================
// TEST DATA FOR DEMO
// ==========================================
const TEST_DATA = {
    agreement_number: "109-K",
    agreement_day: "28",
    agreement_month: "avgust",
    agreement_year: "2026",
    agreement_location: "Каттақўрғон тумани",
    
    title_date: "2021 йил “05” avgust",
    title_number: "98321/45-21",
    body_date: "08-05-2021",
    body_number: "98321/45-21",
    sync_contracts: true,

    tenant_name: "SOBIROV ANVARJON MAHMUDOVICH",
    tenant_district: "Каттақўрғон тумани",
    tenant_mfy: "Mullaqo'rg'on",
    tenant_village: "Bog'ishamol",
    tenant_passport_series: "KA 1294857",
    tenant_passport_date: "14.12.2022",
    tenant_passport_authority: "Самарқанд шаҳар ИИБ томонидан",
    tenant_region: "Самарқанд вилояти",
    tenant_pinfl: "31804921004839",

    landlord_title: "Каттақўрғон туман (шаҳар) ҳокими",
    landlord_name: "Насриддинов Жамшид Тулкинович",

    reg_number: "76-A",
    reg_date: "28 avgust",
    reg_year: "2026",
    cadastre_employee: "А.Раҳмонов"
};

// State containing the current values of fields
let state = { ...DEFAULTS };

// ==========================================
// INITIALIZATION & DRAFT PERSISTENCE
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
    // Load draft if it exists in local storage
    const draft = localStorage.getItem("cad_agreement_draft");
    if (draft) {
        try {
            state = JSON.parse(draft);
        } catch (e) {
            console.error("Error loading draft", e);
        }
    }

    // Set UI elements based on state
    initializeFormInputs();
    updateDocumentPreview();
    setupEventListeners();
    setupTheme();
    updateSyncVisibility();
});

// Fill form inputs with the state
function initializeFormInputs() {
    Object.keys(state).forEach(key => {
        const input = document.getElementById(`in_${key}`);
        if (input) {
            if (input.type === "checkbox") {
                input.checked = state[key];
            } else {
                input.value = state[key];
            }
        }
    });

    // Custom toolbar inputs load from document styles if saved
    const fontSize = localStorage.getItem("cad_font_size") || "14pt";
    const lineHeight = localStorage.getItem("cad_line_height") || "1.5";
    const marginLeft = localStorage.getItem("cad_margin_left") || "25";
    const marginRight = localStorage.getItem("cad_margin_right") || "15";
    const marginTop = localStorage.getItem("cad_margin_top") || "20";
    const highlights = localStorage.getItem("cad_highlights") !== "false";

    document.getElementById("selectFontSize").value = fontSize;
    document.getElementById("selectLineHeight").value = lineHeight;
    document.getElementById("inMarginLeft").value = marginLeft;
    document.getElementById("inMarginRight").value = marginRight;
    document.getElementById("inMarginTop").value = marginTop;
    document.getElementById("toggleHighlights").checked = highlights;

    applyDocStyleStyles(fontSize, lineHeight, marginLeft, marginRight, marginTop, highlights);
}

// Write styles to document CSS variables
function applyDocStyleStyles(fontSize, lineHeight, marginLeft, marginRight, marginTop, highlights) {
    const root = document.documentElement;
    root.style.setProperty("--doc-font-size", fontSize);
    root.style.setProperty("--doc-line-height", lineHeight);
    root.style.setProperty("--doc-margin-left", marginLeft + "mm");
    root.style.setProperty("--doc-margin-right", marginRight + "mm");
    root.style.setProperty("--doc-margin-top", marginTop + "mm");
    root.style.setProperty("--doc-margin-bottom", marginTop + "mm"); // link bottom to top

    const docPage = document.getElementById("documentPage");
    if (highlights) {
        docPage.classList.remove("no-highlights");
    } else {
        docPage.classList.add("no-highlights");
    }
}

// ==========================================
// PREVIEW UPDATE & BINDING
// ==========================================
function updateDocumentPreview() {
    // 1. Core bindings between state keys and span IDs
    const bindings = {
        agreement_number: ["agreement_number"],
        agreement_day: ["agreement_day"],
        agreement_month: ["agreement_month"],
        agreement_year: ["agreement_year"],
        agreement_location: ["agreement_location"],
        title_date: ["title_date"],
        title_number: ["title_number"],
        
        tenant_name: ["tenant_name", "tenant_name_sig"],
        tenant_district: ["tenant_district"],
        tenant_mfy: ["tenant_mfy"],
        tenant_village: ["tenant_village"],
        tenant_passport_series: ["tenant_passport_series"],
        tenant_passport_date: ["tenant_passport_date"],
        tenant_passport_authority: ["tenant_passport_authority"],
        tenant_region: ["tenant_region"],
        tenant_pinfl: ["tenant_pinfl"],
        
        landlord_title: ["landlord_title"],
        landlord_name: ["landlord_name", "landlord_name_sig"],
        
        reg_number: ["reg_number"],
        reg_date: ["reg_date"],
        reg_year: ["reg_year"],
        cadastre_employee: ["cadastre_employee"]
    };

    // Bind contract values based on sync toggle
    if (state.sync_contracts) {
        bindings.title_date.push("body_date", "body_date2");
        bindings.title_number.push("body_number", "body_number2", "body_number3", "body_number4", "body_number5");
    } else {
        bindings.body_date = ["body_date", "body_date2"];
        bindings.body_number = ["body_number", "body_number2", "body_number3", "body_number4", "body_number5"];
    }

    // Apply bindings
    Object.keys(bindings).forEach(stateKey => {
        const spanIds = bindings[stateKey];
        const val = state[stateKey];
        
        spanIds.forEach(spanId => {
            const span = document.getElementById(spanId);
            if (span) {
                // If value is empty, show bracketed placeholder
                if (val && val.trim() !== "") {
                    span.textContent = val;
                } else {
                    const placeholder = getPlaceholderText(stateKey);
                    span.textContent = placeholder;
                }
            }
        });
    });

    // Save draft
    localStorage.setItem("cad_agreement_draft", JSON.stringify(state));
}

// Generate bracketed helper text if field is empty
function getPlaceholderText(key) {
    switch (key) {
        case "agreement_number": return "[ ___ ]";
        case "agreement_day": return "[ __ ]";
        case "agreement_month": return "[ ________ ]";
        case "agreement_year": return "[ 202_ ]";
        case "tenant_name": return "[ F.I.O. ]";
        case "tenant_passport_series": return "[ Pasport Seriya ]";
        case "tenant_pinfl": return "[ JShShIR ]";
        case "body_number": return "[ Shartnoma Raqami ]";
        default: return `[ ${key.replace("_", " ")} ]`;
    }
}

// ==========================================
// EVENT LISTENERS
// ==========================================
function setupEventListeners() {
    // 1. Text Inputs change
    Object.keys(DEFAULTS).forEach(key => {
        const input = document.getElementById(`in_${key}`);
        if (!input) return;

        if (input.type === "checkbox") {
            input.addEventListener("change", (e) => {
                state[key] = e.target.checked;
                if (key === "sync_contracts") {
                    updateSyncVisibility();
                }
                updateDocumentPreview();
            });
        } else {
            input.addEventListener("input", (e) => {
                state[key] = e.target.value;
                updateDocumentPreview();
            });

            // Focus triggers scrolling and active highlighting in preview
            input.addEventListener("focus", () => {
                highlightPreviewField(key, true);
                
                // Auto-expand card if collapsed during tab navigation
                const card = input.closest('.form-section-card');
                if (card && card.classList.contains('collapsed')) {
                    toggleCard(card.id);
                }
            });
            input.addEventListener("blur", () => {
                highlightPreviewField(key, false);
            });
        }
    });

    // 2. Font Size selector
    document.getElementById("selectFontSize").addEventListener("change", (e) => {
        const val = e.target.value;
        localStorage.setItem("cad_font_size", val);
        document.documentElement.style.setProperty("--doc-font-size", val);
    });

    // 3. Line Height selector
    document.getElementById("selectLineHeight").addEventListener("change", (e) => {
        const val = e.target.value;
        localStorage.setItem("cad_line_height", val);
        document.documentElement.style.setProperty("--doc-line-height", val);
    });

    // 4. Margins change
    const updateMargin = () => {
        const left = document.getElementById("inMarginLeft").value;
        const right = document.getElementById("inMarginRight").value;
        const top = document.getElementById("inMarginTop").value;

        localStorage.setItem("cad_margin_left", left);
        localStorage.setItem("cad_margin_right", right);
        localStorage.setItem("cad_margin_top", top);

        applyDocStyleStyles(
            document.getElementById("selectFontSize").value,
            document.getElementById("selectLineHeight").value,
            left,
            right,
            top,
            document.getElementById("toggleHighlights").checked
        );
    };
    document.getElementById("inMarginLeft").addEventListener("input", updateMargin);
    document.getElementById("inMarginRight").addEventListener("input", updateMargin);
    document.getElementById("inMarginTop").addEventListener("input", updateMargin);

    // 5. Highlight Toggle
    document.getElementById("toggleHighlights").addEventListener("change", (e) => {
        const checked = e.target.checked;
        localStorage.setItem("cad_highlights", checked);
        const docPage = document.getElementById("documentPage");
        if (checked) {
            docPage.classList.remove("no-highlights");
        } else {
            docPage.classList.add("no-highlights");
        }
    });

    // 6. Reset Button
    document.getElementById("btnReset").addEventListener("click", () => {
        if (confirm("Haqiqatan ham barcha maydonlarni andozadagi standart holatiga qaytarmoqchimisiz? Kiritilgan ma'lumotlar o'chadi.")) {
            state = { ...DEFAULTS };
            initializeFormInputs();
            updateDocumentPreview();
            updateSyncVisibility();
        }
    });

    // 7. Test Data Button
    document.getElementById("btnTestData").addEventListener("click", () => {
        state = { ...TEST_DATA };
        initializeFormInputs();
        updateDocumentPreview();
        updateSyncVisibility();
        
        // Show indicator message
        showToast("Namunaviy test ma'lumotlari yuklandi!");
    });

    // 8. Print Button
    document.getElementById("btnPrint").addEventListener("click", () => {
        window.print();
    });
}

// ==========================================
// SYNC LOGIC VISIBILITY
// ==========================================
function updateSyncVisibility() {
    const syncCheckbox = document.getElementById("in_sync_contracts");
    const bodyFields = document.getElementById("body_contract_fields");
    const bodyDateInput = document.getElementById("in_body_date");
    const bodyNumInput = document.getElementById("in_body_number");

    if (syncCheckbox.checked) {
        bodyFields.style.opacity = "0.5";
        bodyDateInput.disabled = true;
        bodyNumInput.disabled = true;
        bodyFields.title = "Avtomatik sinxronlash yoqilgan";
    } else {
        bodyFields.style.opacity = "1";
        bodyDateInput.disabled = false;
        bodyNumInput.disabled = false;
        bodyFields.removeAttribute("title");
    }
}

// ==========================================
// HIGHLIGHT & SCROLL PREVIEW ON FOCUS
// ==========================================
function highlightPreviewField(key, isFocus) {
    let spanIds = [];
    
    // Map state key to the elements in preview page
    if (key === "tenant_name") {
        spanIds = ["tenant_name", "tenant_name_sig"];
    } else if (key === "landlord_name") {
        spanIds = ["landlord_name", "landlord_name_sig"];
    } else if (key === "title_date") {
        spanIds = ["title_date"];
        if (state.sync_contracts) spanIds.push("body_date", "body_date2");
    } else if (key === "title_number") {
        spanIds = ["title_number"];
        if (state.sync_contracts) spanIds.push("body_number", "body_number2", "body_number3", "body_number4", "body_number5");
    } else if (key === "body_date") {
        if (!state.sync_contracts) spanIds = ["body_date", "body_date2"];
    } else if (key === "body_number") {
        if (!state.sync_contracts) spanIds = ["body_number", "body_number2", "body_number3", "body_number4", "body_number5"];
    } else {
        spanIds = [key];
    }

    spanIds.forEach((spanId, idx) => {
        const span = document.getElementById(spanId);
        if (span) {
            if (isFocus) {
                span.classList.add("active-field");
                // Scroll the first element of matching elements into view gently
                if (idx === 0) {
                    span.scrollIntoView({ behavior: "smooth", block: "center" });
                }
            } else {
                span.classList.remove("active-field");
            }
        }
    });
}

// ==========================================
// ACCORDION TOGGLE (Only one open at a time)
// ==========================================
window.toggleCard = function(cardId) {
    const cards = document.querySelectorAll('.form-section-card');
    cards.forEach(card => {
        if (card.id === cardId) {
            card.classList.toggle("collapsed");
        } else {
            card.classList.add("collapsed");
        }
    });
};

// ==========================================
// THEME HANDLING
// ==========================================
function setupTheme() {
    const themeToggle = document.getElementById("themeToggle");
    
    // Load theme setting
    const savedTheme = localStorage.getItem("cad_theme") || "dark";
    document.body.setAttribute("data-theme", savedTheme);
    updateThemeIcon(savedTheme);

    themeToggle.addEventListener("click", () => {
        const currentTheme = document.body.getAttribute("data-theme");
        const newTheme = currentTheme === "dark" ? "light" : "dark";
        document.body.setAttribute("data-theme", newTheme);
        localStorage.setItem("cad_theme", newTheme);
        updateThemeIcon(newTheme);
    });
}

function updateThemeIcon(theme) {
    const themeToggle = document.getElementById("themeToggle");
    if (theme === "dark") {
        themeToggle.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`;
    } else {
        themeToggle.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`;
    }
}

// ==========================================
// HELPER TOAST
// ==========================================
function showToast(message) {
    const toast = document.createElement("div");
    toast.style.position = "fixed";
    toast.style.bottom = "30px";
    toast.style.right = "30px";
    toast.style.background = "rgba(16, 185, 129, 0.95)";
    toast.style.color = "white";
    toast.style.padding = "14px 24px";
    toast.style.borderRadius = "10px";
    toast.style.boxShadow = "0 8px 30px rgba(0,0,0,0.3)";
    toast.style.fontFamily = "var(--font-ui)";
    toast.style.fontSize = "0.9rem";
    toast.style.fontWeight = "500";
    toast.style.zIndex = "1000";
    toast.style.transition = "all 0.3s ease";
    toast.style.transform = "translateY(50px)";
    toast.style.opacity = "0";

    document.body.appendChild(toast);
    
    // trigger animation
    setTimeout(() => {
        toast.textContent = message;
        toast.style.transform = "translateY(0)";
        toast.style.opacity = "1";
    }, 50);

    // remove after 3s
    setTimeout(() => {
        toast.style.transform = "translateY(50px)";
        toast.style.opacity = "0";
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}
