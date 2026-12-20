import { Language } from '../types/models';

export const TRANSLATIONS: Record<
  Language,
  {
    nav: {
      about: string;
      projects: string;
      dataLab: string;
      blog: string;
      journey: string;
      contact: string;
      admin: string;
      home: string;
    };
    actions: {
      discoverProjects: string;
      exploreJourney: string;
      contactMe: string;
      downloadCv: string;
      viewDataLab: string;
      readBlog: string;
      viewDetails: string;
      back: string;
      exportCsv: string;
      exportJson: string;
      all: string;
      lightMode: string;
      darkMode: string;
    };
    hero: {
      demoCaption: string;
      meanLabel: string;
      stdLabel: string;
      thresholdLabel: string;
      probabilityLabel: string;
      anchorDegreeTitle: string;
      anchorDegreeSub: string;
      anchorInstTitle: string;
      anchorInstSub: string;
      anchorLeadTitle: string;
      anchorLeadSub: string;
      anchorToolsTitle: string;
      anchorToolsSub: string;
    };
    sections: {
      aboutTitle: string;
      aboutSubtitle: string;
      portraitPlaceholderTitle: string;
      portraitPlaceholderSub: string;
      highlightsTitle: string;
      languagesTitle: string;
      interestsTitle: string;
      projectsTitle: string;
      projectsSubtitle: string;
      projectsEmptyTitle: string;
      projectsEmptyBody: string;
      blogTitle: string;
      blogSubtitle: string;
      blogEmptyTitle: string;
      blogEmptyBody: string;
      journeyTitle: string;
      journeySubtitle: string;
      educationTitle: string;
      experienceTitle: string;
      leadershipTitle: string;
      skillsTitle: string;
      skillsSubtitle: string;
      certificationsTitle: string;
      contactTitle: string;
      contactSubtitle: string;
      dataLabTitle: string;
      dataLabSubtitle: string;
    };
    dataSourceLabels: {
      static: string;
      demonstration: string;
      periodic: string;
      realtime: string;
    };
    contactForm: {
      name: string;
      email: string;
      organization: string;
      category: string;
      subject: string;
      message: string;
      submit: string;
      submitting: string;
      successTitle: string;
      successBody: string;
    };
    footer: {
      navigation: string;
      resources: string;
      rights: string;
    };
  }
> = {
  fr: {
    nav: {
      about: 'À propos',
      projects: 'Projets',
      dataLab: 'Data Lab',
      blog: 'Blog',
      journey: 'Parcours',
      contact: 'Me contacter',
      admin: 'Administration',
      home: 'Accueil',
    },
    actions: {
      discoverProjects: 'Découvrir mes projets',
      exploreJourney: 'Explorer mon parcours',
      contactMe: 'Me contacter',
      downloadCv: 'Télécharger mon CV',
      viewDataLab: 'Ouvrir le Data Lab',
      readBlog: 'Lire les articles',
      viewDetails: 'Consulter l’étude',
      back: 'Retour',
      exportCsv: 'Exporter CSV',
      exportJson: 'Exporter JSON',
      all: 'Tout',
      lightMode: 'Clair',
      darkMode: 'Sombre',
    },
    hero: {
      demoCaption: 'Démonstration interactive — Loi normale paramétrique simulée',
      meanLabel: 'Moyenne (μ)',
      stdLabel: 'Écart-type (σ)',
      thresholdLabel: 'Seuil (x₀)',
      probabilityLabel: 'P(X ≤ x₀)',
      anchorDegreeTitle: 'ENEAM · 2026',
      anchorDegreeSub: 'Licence en Statistiques Démographiques et Sociales',
      anchorInstTitle: 'LNB & DGEOCS',
      anchorInstSub: 'Contrôle qualité, registres et suivi-évaluation',
      anchorLeadTitle: 'ASSES (2025–2026)',
      anchorLeadSub: 'Secrétaire Général de l’association',
      anchorToolsTitle: 'Outils statistiques',
      anchorToolsSub: 'SPSS · Stata · R · Python · KoboCollect · CSPro',
    },
    sections: {
      aboutTitle: 'À propos',
      aboutSubtitle: 'Rigueur méthodologique, fiabilité des données et clarté analytique.',
      portraitPlaceholderTitle: 'Portrait professionnel',
      portraitPlaceholderSub: 'Portrait officiel à paraître. Aucune image fictive n’est affichée.',
      highlightsTitle: 'Points clés du profil',
      languagesTitle: 'Langues',
      interestsTitle: 'Centres d’intérêt',
      projectsTitle: 'Galerie de projets',
      projectsSubtitle: 'Études de cas, analyses quantitatives et visualisations statistiques.',
      projectsEmptyTitle: 'Aucun projet publié pour le moment',
      projectsEmptyBody:
        'Cet espace accueille uniquement des travaux authentiques. Les études de cas et rapports seront publiés ici prochainement.',
      blogTitle: 'Blog & Publications',
      blogSubtitle: 'Articles scientifiques, notes méthodologiques et réflexions statistiques.',
      blogEmptyTitle: 'Aucun article publié pour le moment',
      blogEmptyBody:
        'Les publications, analyses méthodologiques et billets techniques apparaîtront ici dès leur mise en ligne.',
      journeyTitle: 'Formation et expériences',
      journeySubtitle: 'Parcours académique, expériences en institutions publiques et engagement associatif.',
      educationTitle: 'Formation académique',
      experienceTitle: 'Expériences professionnelles',
      leadershipTitle: 'Leadership et engagement associatif',
      skillsTitle: 'Compétences et outils',
      skillsSubtitle: 'Organisation par domaine de pratique, sans pourcentages arbitraires.',
      certificationsTitle: 'Certifications',
      contactTitle: 'Contact et consulting',
      contactSubtitle: 'Disponible pour des échanges professionnels, collaborations de recherche ou missions d’appui statistique.',
      dataLabTitle: 'Data Lab',
      dataLabSubtitle: 'Explorations statistiques interactives et import de jeux de données validés.',
    },
    dataSourceLabels: {
      static: 'Jeu statique',
      demonstration: 'Démonstration simulée',
      periodic: 'Actualisation périodique',
      realtime: 'Temps réel connecté',
    },
    contactForm: {
      name: 'Nom complet',
      email: 'Adresse e-mail',
      organization: 'Organisation / Institution (optionnel)',
      category: 'Type de demande',
      subject: 'Objet',
      message: 'Message',
      submit: 'Envoyer le message',
      submitting: 'Envoi en cours…',
      successTitle: 'Message enregistré',
      successBody:
        'Votre demande a été enregistrée de manière sécurisée dans la base de données et est désormais accessible depuis l’espace d’administration.',
    },
    footer: {
      navigation: 'Navigation',
      resources: 'Ressources',
      rights: 'Tous droits réservés.',
    },
  },
  en: {
    nav: {
      about: 'About',
      projects: 'Projects',
      dataLab: 'Data Lab',
      blog: 'Blog',
      journey: 'Background',
      contact: 'Contact',
      admin: 'Administration',
      home: 'Home',
    },
    actions: {
      discoverProjects: 'Explore projects',
      exploreJourney: 'View background',
      contactMe: 'Contact me',
      downloadCv: 'Download CV',
      viewDataLab: 'Open Data Lab',
      readBlog: 'Read articles',
      viewDetails: 'Read case study',
      back: 'Back',
      exportCsv: 'Export CSV',
      exportJson: 'Export JSON',
      all: 'All',
      lightMode: 'Light',
      darkMode: 'Dark',
    },
    hero: {
      demoCaption: 'Interactive demonstration — Simulated parametric normal model',
      meanLabel: 'Mean (μ)',
      stdLabel: 'Std. dev. (σ)',
      thresholdLabel: 'Threshold (x₀)',
      probabilityLabel: 'P(X ≤ x₀)',
      anchorDegreeTitle: 'ENEAM · 2026',
      anchorDegreeSub: 'BSc in Demographic and Social Statistics',
      anchorInstTitle: 'LNB & DGEOCS',
      anchorInstSub: 'Quality control, registers, and M&E',
      anchorLeadTitle: 'ASSES (2025–2026)',
      anchorLeadSub: 'Secretary General of the association',
      anchorToolsTitle: 'Statistical stack',
      anchorToolsSub: 'SPSS · Stata · R · Python · KoboCollect · CSPro',
    },
    sections: {
      aboutTitle: 'About',
      aboutSubtitle: 'Methodological rigor, reliable data, and analytical clarity.',
      portraitPlaceholderTitle: 'Professional portrait',
      portraitPlaceholderSub: 'Official portrait forthcoming. No fictional image is displayed.',
      highlightsTitle: 'Profile highlights',
      languagesTitle: 'Languages',
      interestsTitle: 'Interests',
      projectsTitle: 'Project Portfolio',
      projectsSubtitle: 'Case studies, quantitative analyses, and statistical visualizations.',
      projectsEmptyTitle: 'No published projects yet',
      projectsEmptyBody:
        'This gallery only presents authentic work. Real case studies and PDF reports will be published here soon.',
      blogTitle: 'Blog & Publications',
      blogSubtitle: 'Scientific articles, methodological notes, and statistical insights.',
      blogEmptyTitle: 'No published articles yet',
      blogEmptyBody:
        'Technical essays and methodological articles will appear here once published.',
      journeyTitle: 'Education & Experience',
      journeySubtitle: 'Academic path, institutional internships, and association leadership.',
      educationTitle: 'Education',
      experienceTitle: 'Professional Experience',
      leadershipTitle: 'Leadership & Engagement',
      skillsTitle: 'Skills & Tools',
      skillsSubtitle: 'Organized by practice area, without arbitrary percentage bars.',
      certificationsTitle: 'Certifications',
      contactTitle: 'Contact & Consulting',
      contactSubtitle: 'Open to recruitment discussions, research collaborations, and statistical consulting inquiries.',
      dataLabTitle: 'Data Lab',
      dataLabSubtitle: 'Interactive statistical explorations and validated dataset imports.',
    },
    dataSourceLabels: {
      static: 'Static dataset',
      demonstration: 'Simulated demonstration',
      periodic: 'Periodic refresh',
      realtime: 'Connected real-time',
    },
    contactForm: {
      name: 'Full name',
      email: 'Email address',
      organization: 'Organization / Institution (optional)',
      category: 'Inquiry category',
      subject: 'Subject',
      message: 'Message',
      submit: 'Send message',
      submitting: 'Sending…',
      successTitle: 'Message recorded',
      successBody:
        'Your inquiry has been securely saved to the database and is now available inside the administration dashboard.',
    },
    footer: {
      navigation: 'Navigation',
      resources: 'Resources',
      rights: 'All rights reserved.',
    },
  },
};
