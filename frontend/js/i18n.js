// I18n Manager
const i18n = {
    currentLang: localStorage.getItem('lang') || 'en',

    init() {
        this.applyTranslations();
        this.updateToggleButton();
    },

    toggleLanguage() {
        this.currentLang = this.currentLang === 'en' ? 'fr' : 'en';
        localStorage.setItem('lang', this.currentLang);
        this.applyTranslations();
        this.updateToggleButton();

        // Trigger event for components that need manual updating (like charts)
        window.dispatchEvent(new CustomEvent('languageChanged', { detail: this.currentLang }));
    },

    applyTranslations() {
        const langData = translations[this.currentLang];

        // Translate all elements with data-i18n attribute
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (langData[key]) {
                if (el.tagName === 'INPUT' && (el.type === 'text' || el.type === 'search' || el.type === 'url' || el.type === 'number')) {
                    el.placeholder = langData[key];
                } else {
                    el.innerHTML = langData[key];
                }
            }
        });

        // Update document title if applicable
        const pageTitleKey = document.body.getAttribute('data-i18n-title');
        if (pageTitleKey && langData[pageTitleKey]) {
            document.title = `${langData[pageTitleKey]} - FreelancerHub`;
        }
    },

    updateToggleButton() {
        const toggleBtn = document.getElementById('langToggle');
        if (toggleBtn) {
            toggleBtn.textContent = this.currentLang === 'en' ? 'FR' : 'EN';
        }
    },

    t(key) {
        return translations[this.currentLang][key] || key;
    }
};

// Initialize on DOM load
document.addEventListener('DOMContentLoaded', () => i18n.init());
