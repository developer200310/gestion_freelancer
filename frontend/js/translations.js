const translations = {
    en: {
        // Navbar
        nav_freelancers: "Freelancers",
        nav_favorites: "Favorites",
        nav_scraping: "Scraping",
        nav_stats: "Statistics",
        nav_about: "About",
        nav_login: "Login",
        nav_register: "Register",
        nav_logout: "Logout",

        // Dashboard
        search_placeholder: "Search by name...",
        filter_all: "All Statuses",
        filter_available: "Available",
        filter_busy: "Busy",
        filter_inactive: "Inactive",
        add_freelancer: "Add Freelancer",
        hero_title: "Find the <br> <span class=\"text-malt-red\">freelance</span> <br> ideal.",
        hero_subtitle: "Access the largest community of digital talents in France to realize all your projects.",
        hero_tag: "Web project management",
        hero_cta: "Start now",

        // Freelancer Card
        rate: "Rate",
        experience: "Exp",
        years: "Years",

        // Scraping Page
        scraping_title: "Business Scraper (Google Maps)",
        city_label: "City:",
        keyword_label: "Keyword (Business Type):",
        scrape_btn: "Scrape Businesses",
        table_name: "Name",
        table_address: "Address",
        table_phone: "Phone",
        table_rating: "Rating",
        table_city: "City",

        // Statistics
        stats_title: "Platform Statistics",
        total_freelancers: "Total Freelancers",
        avg_rate: "Average Rate",
        places_scraped: "Places Scraped",

        // About
        about_title: "About FreelancerHub",
        about_text: "FreelancerHub is a premium platform designed to connect top-tier Moroccan freelancers with global opportunities. Our advanced scraping engine helps you find businesses and partners across the kingdom with ease.",

        // Modals / Common
        modal_add_title: "Add Freelancer",
        modal_edit_title: "Edit Freelancer",
        name: "Name",
        skill: "Skill",
        rate_h: "Rate (€/h)",
        photo_url: "Photo URL",
        status: "Status",
        cancel: "Cancel",
        save: "Save",

        // Auth
        email: "Email",
        username: "Username",
        password: "Password",
        no_account: "Don't have an account?",
        already_have_account: "Already have an account?",
        home_subtitle: "The ultimate platform to discover, connect, and collaborate with top-tier freelancers worldwide.",
        login_required: "Login Required",

        // Footer
        footer_slogan: "Connecting Moroccan talent with global opportunities.",
        footer_links: "Quick Links",
        footer_contact: "Contact",
        footer_rights: "All rights reserved.",

        // Favorites
        no_favorites: "No favorites yet.",
        remove: "Remove",
        removed_fav: "Removed from favorites",
        no_freelancers: "No freelancers found.",
        no_data: "No data found. Wait 10-20 seconds after scraping."
    },
    fr: {
        // Navbar
        nav_freelancers: "Freelances",
        nav_favorites: "Favoris",
        nav_scraping: "Scrapage",
        nav_stats: "Statistiques",
        nav_about: "À Propos",
        nav_login: "Connexion",
        nav_register: "Inscription",
        nav_logout: "Déconnexion",

        // Dashboard
        search_placeholder: "Rechercher par nom...",
        filter_all: "Tous les Statuts",
        filter_available: "Disponible",
        filter_busy: "Occupé",
        filter_inactive: "Inactif",
        add_freelancer: "Ajouter un Freelance",
        hero_title: "Trouvez le <br> <span class=\"text-malt-red\">freelance</span> <br> idéal.",
        hero_subtitle: "Accédez à la plus grande communauté de talents du numérique en France pour réaliser tous vos projets.",
        hero_tag: "Gestion de projet web",
        hero_cta: "Démarrer maintenant",

        // Freelancer Card
        rate: "Tarif",
        experience: "Exp",
        years: "Ans",

        // Scraping Page
        scraping_title: "Scraper de Business (Google Maps)",
        city_label: "Ville:",
        keyword_label: "Mot-clé (Type de commerce):",
        scrape_btn: "Lancer le Scrapage",
        table_name: "Nom",
        table_address: "Adresse",
        table_phone: "Téléphone",
        table_rating: "Note",
        table_city: "Ville",

        // Statistics
        stats_title: "Statistiques de la Plateforme",
        total_freelancers: "Total Freelances",
        avg_rate: "Tarif Moyen",
        places_scraped: "Lieux Scrapés",

        // About
        about_title: "À Propos de FreelancerHub",
        about_text: "FreelancerHub est une plateforme premium conçue pour connecter les meilleurs freelances marocains aux opportunités mondiales. Notre moteur de scrapage avancé vous aide à trouver facilement des entreprises et des partenaires à travers le royaume.",

        // Modals / Common
        modal_add_title: "Ajouter un Freelance",
        modal_edit_title: "Modifier le Freelance",
        name: "Nom",
        skill: "Compétence",
        rate_h: "Tarif (€/h)",
        photo_url: "URL Photo",
        status: "Statut",
        cancel: "Annuler",
        save: "Enregistrer",

        // Auth
        email: "Email",
        username: "Nom d'utilisateur",
        password: "Mot de passe",
        no_account: "Vous n'avez pas de compte ?",
        already_have_account: "Vous avez déjà un compte ?",
        home_subtitle: "La plateforme ultime pour découvrir, se connecter et collaborer avec les meilleurs freelances du monde entier.",
        login_required: "Connexion Requise",

        // Footer
        footer_slogan: "Connecter les talents marocains aux opportunités mondiales.",
        footer_links: "Liens Rapides",
        footer_contact: "Contact",
        footer_rights: "Tous droits réservés.",

        // Favorites
        no_favorites: "Aucun favori pour le moment.",
        remove: "Supprimer",
        removed_fav: "Retiré des favoris",
        no_freelancers: "Aucun freelance trouvé.",
        no_data: "Aucune donnée trouvée. Attendez 10-20 secondes après le scrapage."
    }
};

if (typeof module !== 'undefined') {
    module.exports = translations;
} else {
    window.translations = translations;
}
