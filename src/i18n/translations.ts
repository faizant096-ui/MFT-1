export type Locale = 'en' | 'fr' | 'de';

export interface TranslationCopy {
  languageName: string;
  topBar: {
    brand: string;
    help: string;
    language: string;
  };
  login: {
    title: string;
    subtitle: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    forgotPassword: string;
    signIn: string;
    signingIn: string;
    rememberMe: string;
    showPassword: string;
    hidePassword: string;
    errors: {
      emailRequired: string;
      emailInvalid: string;
      passwordRequired: string;
      passwordTooShort: string;
    };
    noAccountPrompt: string;
    signUpLink: string;
  };
  signup: {
    title: string;
    subtitle: string;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    businessNameLabel: string;
    businessNamePlaceholder: string;
    confirmPasswordLabel: string;
    confirmPasswordPlaceholder: string;
    createAccount: string;
    creatingAccount: string;
    haveAccountPrompt: string;
    signInLink: string;
    errors: {
      nameRequired: string;
      passwordMismatch: string;
    };
  };
  recovery: {
    title: string;
    subtitle: string;
    emailLabel: string;
    submit: string;
    submitting: string;
    backToLogin: string;
    sentTitle: string;
    sentPrefix: string;
    sentSuffix: string;
    resend: string;
    resentConfirmation: string;
  };
  handoff: {
    title: string;
    subtitle: string;
    accountLabel: string;
    sessionLabel: string;
    rememberLabel: string;
    rememberActive: string;
    rememberSessionOnly: string;
    readyNote: string;
    signOut: string;
  };
  footer: {
    helpCenter: string;
    privacyPolicy: string;
  };
  modals: {
    close: string;
    help: {
      title: string;
      intro: string;
      items: Array<{ heading: string; body: string }>;
      contactLabel: string;
      contactValue: string;
    };
    privacy: {
      title: string;
      intro: string;
      sections: Array<{ heading: string; body: string }>;
      updated: string;
    };
  };
}

export const TRANSLATIONS: Record<Locale, TranslationCopy> = {
  en: {
    languageName: 'English',
    topBar: {
      brand: 'KarobarDesk',
      help: 'Help',
      language: 'Language',
    },
    login: {
      title: 'Admin Login',
      subtitle: 'Welcome back. Please enter your details to access the inventory system.',
      emailLabel: 'Email Address',
      emailPlaceholder: 'e.g., admin@karobardesk.com',
      passwordLabel: 'Password',
      passwordPlaceholder: 'Password',
      forgotPassword: 'Forgot Password?',
      signIn: 'Sign In',
      signingIn: 'Signing In...',
      rememberMe: 'Remember me for 30 days',
      showPassword: 'Show password',
      hidePassword: 'Hide password',
      errors: {
        emailRequired: 'Please enter your email address.',
        emailInvalid: 'Please enter a valid email address.',
        passwordRequired: 'Please enter your password.',
        passwordTooShort: 'Password must be at least 6 characters.',
      },
      noAccountPrompt: "Don't have an account?",
      signUpLink: 'Sign up',
    },
    signup: {
      title: 'Create Account',
      subtitle: 'Start free with up to 15 active watches in your KarobarDesk workspace.',
      fullNameLabel: 'Full Name',
      fullNamePlaceholder: 'e.g., Faizan Tariq',
      businessNameLabel: 'Business Name (optional)',
      businessNamePlaceholder: 'e.g., KarobarDesk',
      confirmPasswordLabel: 'Confirm Password',
      confirmPasswordPlaceholder: 'Re-enter password',
      createAccount: 'Create Free Account',
      creatingAccount: 'Creating Account...',
      haveAccountPrompt: 'Already have an account?',
      signInLink: 'Sign in',
      errors: {
        nameRequired: 'Please enter your full name.',
        passwordMismatch: 'Passwords do not match.',
      },
    },
    recovery: {
      title: 'Reset Password',
      subtitle: 'Enter the email associated with your admin account and we will send recovery instructions.',
      emailLabel: 'Email Address',
      submit: 'Send Reset Link',
      submitting: 'Sending Link...',
      backToLogin: 'Back to Sign In',
      sentTitle: 'Check Your Inbox',
      sentPrefix: 'We sent password reset instructions to',
      sentSuffix: 'If the address is registered, the link will arrive within a few minutes.',
      resend: 'Resend Link',
      resentConfirmation: 'A fresh reset link has been sent.',
    },
    handoff: {
      title: 'Signed In',
      subtitle: 'Your admin session is active and ready for the inventory workspace.',
      accountLabel: 'Account',
      sessionLabel: 'Authenticated',
      rememberLabel: 'Persistence',
      rememberActive: 'Email remembered for 30 days',
      rememberSessionOnly: 'Current session only',
      readyNote: 'This authenticated view is ready to connect to your next destination page whenever you provide its layout and data.',
      signOut: 'Sign Out',
    },
    footer: {
      helpCenter: 'Help Center',
      privacyPolicy: 'Privacy Policy',
    },
    modals: {
      close: 'Close',
      help: {
        title: 'Admin Help Center',
        intro: 'Quick guidance for signing in to the KarobarDesk inventory portal.',
        items: [
          {
            heading: 'Signing in with your admin email',
            body: 'Use your assigned boutique or warehouse administrator email address along with a password of at least 6 characters.',
          },
          {
            heading: 'Password recovery',
            body: 'Select "Forgot Password?" on the login card to request a secure recovery link directly to your registered inbox.',
          },
          {
            heading: 'Remember me for 30 days',
            body: 'Enabling this option stores only your email address in this browser for 30 days so future sign-ins are faster. Your password is never stored locally.',
          },
        ],
        contactLabel: 'IT Support Desk',
        contactValue: 'support@karobardesk.com',
      },
      privacy: {
        title: 'Privacy Policy',
        intro: 'How authentication details and browser preferences are handled on this portal.',
        sections: [
          {
            heading: 'Local Browser Storage',
            body: 'When "Remember me for 30 days" is selected, only your email address and expiration timestamp are saved in local storage. Unchecking the box on sign-in clears this record immediately.',
          },
          {
            heading: 'Credential Handling',
            body: 'Passwords are never written to local storage or exposed in URL parameters. Visibility toggling operates strictly within the active input field.',
          },
          {
            heading: 'Access Auditing',
            body: 'Administrative portal sessions are intended strictly for authorized inventory staff.',
          },
        ],
        updated: 'Last updated December 2026',
      },
    },
  },
  fr: {
    languageName: 'Français',
    topBar: {
      brand: 'KarobarDesk',
      help: 'Aide',
      language: 'Langue',
    },
    login: {
      title: 'Connexion Admin',
      subtitle: 'Bon retour. Veuillez saisir vos identifiants pour accéder au système d’inventaire.',
      emailLabel: 'Adresse e-mail',
      emailPlaceholder: 'ex., admin@karobardesk.com',
      passwordLabel: 'Mot de passe',
      passwordPlaceholder: 'Mot de passe',
      forgotPassword: 'Mot de passe oublié ?',
      signIn: 'Se connecter',
      signingIn: 'Connexion...',
      rememberMe: 'Se souvenir de moi pendant 30 jours',
      showPassword: 'Afficher le mot de passe',
      hidePassword: 'Masquer le mot de passe',
      errors: {
        emailRequired: 'Veuillez saisir votre adresse e-mail.',
        emailInvalid: 'Veuillez saisir une adresse e-mail valide.',
        passwordRequired: 'Veuillez saisir votre mot de passe.',
        passwordTooShort: 'Le mot de passe doit contenir au moins 6 caractères.',
      },
      noAccountPrompt: 'Pas encore de compte ?',
      signUpLink: 'Créer un compte',
    },
    signup: {
      title: 'Créer un compte',
      subtitle: 'Commencez gratuitement avec jusqu’à 15 montres actives sur KarobarDesk.',
      fullNameLabel: 'Nom complet',
      fullNamePlaceholder: 'ex., Faizan Tariq',
      businessNameLabel: 'Nom de la boutique (facultatif)',
      businessNamePlaceholder: 'ex., KarobarDesk',
      confirmPasswordLabel: 'Confirmer le mot de passe',
      confirmPasswordPlaceholder: 'Confirmez le mot de passe',
      createAccount: 'Créer un compte gratuit',
      creatingAccount: 'Création...',
      haveAccountPrompt: 'Vous avez déjà un compte ?',
      signInLink: 'Se connecter',
      errors: {
        nameRequired: 'Veuillez saisir votre nom complet.',
        passwordMismatch: 'Les mots de passe ne correspondent pas.',
      },
    },
    recovery: {
      title: 'Réinitialiser le mot de passe',
      subtitle: 'Saisissez l’adresse e-mail associée à votre compte administrateur pour recevoir les instructions.',
      emailLabel: 'Adresse e-mail',
      submit: 'Envoyer le lien',
      submitting: 'Envoi en cours...',
      backToLogin: 'Retour à la connexion',
      sentTitle: 'Vérifiez votre boîte de réception',
      sentPrefix: 'Nous avons envoyé les instructions de réinitialisation à',
      sentSuffix: 'Si cette adresse est enregistrée, le lien arrivera sous quelques minutes.',
      resend: 'Renvoyer le lien',
      resentConfirmation: 'Un nouveau lien a été envoyé.',
    },
    handoff: {
      title: 'Connecté',
      subtitle: 'Votre session administrateur est active et prête pour l’espace d’inventaire.',
      accountLabel: 'Compte',
      sessionLabel: 'Authentifié',
      rememberLabel: 'Persistance',
      rememberActive: 'E-mail mémorisé pendant 30 jours',
      rememberSessionOnly: 'Session actuelle uniquement',
      readyNote: 'Cet espace authentifié est prêt à accueillir votre page de destination dès que vous en fournirez les détails.',
      signOut: 'Se déconnecter',
    },
    footer: {
      helpCenter: 'Centre d’aide',
      privacyPolicy: 'Confidentialité',
    },
    modals: {
      close: 'Fermer',
      help: {
        title: 'Centre d’aide Admin',
        intro: 'Guide rapide pour accéder au portail d’inventaire KarobarDesk.',
        items: [
          {
            heading: 'Connexion avec votre e-mail',
            body: 'Utilisez votre adresse administrateur boutique ou entrepôt avec un mot de passe d’au moins 6 caractères.',
          },
          {
            heading: 'Récupération du mot de passe',
            body: 'Cliquez sur « Mot de passe oublié ? » pour recevoir un lien de réinitialisation par e-mail.',
          },
          {
            heading: 'Mémorisation 30 jours',
            body: 'Cette option conserve uniquement votre adresse e-mail dans ce navigateur pendant 30 jours. Aucun mot de passe n’est stocké.',
          },
        ],
        contactLabel: 'Support informatique',
        contactValue: 'support@karobardesk.com',
      },
      privacy: {
        title: 'Politique de confidentialité',
        intro: 'Comment vos informations d’authentification sont gérées sur ce portail.',
        sections: [
          {
            heading: 'Stockage local du navigateur',
            body: 'Lorsque « Se souvenir de moi pendant 30 jours » est activé, seuls votre e-mail et une date d’expiration sont enregistrés localement.',
          },
          {
            heading: 'Protection des identifiants',
            body: 'Les mots de passe ne sont jamais écrits dans le stockage local ni exposés dans l’URL.',
          },
          {
            heading: 'Contrôle d’accès',
            body: 'L’accès administrateur est strictement réservé au personnel autorisé.',
          },
        ],
        updated: 'Dernière mise à jour décembre 2026',
      },
    },
  },
  de: {
    languageName: 'Deutsch',
    topBar: {
      brand: 'KarobarDesk',
      help: 'Hilfe',
      language: 'Sprache',
    },
    login: {
      title: 'Admin-Anmeldung',
      subtitle: 'Willkommen zurück. Geben Sie Ihre Daten ein, um auf das Inventarsystem zuzugreifen.',
      emailLabel: 'E-Mail-Adresse',
      emailPlaceholder: 'z. B. admin@karobardesk.com',
      passwordLabel: 'Passwort',
      passwordPlaceholder: 'Passwort',
      forgotPassword: 'Passwort vergessen?',
      signIn: 'Anmelden',
      signingIn: 'Wird angemeldet...',
      rememberMe: '30 Tage angemeldet bleiben',
      showPassword: 'Passwort anzeigen',
      hidePassword: 'Passwort verbergen',
      errors: {
        emailRequired: 'Bitte geben Sie Ihre E-Mail-Adresse ein.',
        emailInvalid: 'Bitte geben Sie eine gültige E-Mail-Adresse ein.',
        passwordRequired: 'Bitte geben Sie Ihr Passwort ein.',
        passwordTooShort: 'Das Passwort muss mindestens 6 Zeichen lang sein.',
      },
      noAccountPrompt: 'Noch kein Konto?',
      signUpLink: 'Registrieren',
    },
    signup: {
      title: 'Konto erstellen',
      subtitle: 'Starten Sie kostenlos mit bis zu 15 aktiven Uhren in KarobarDesk.',
      fullNameLabel: 'Vollständiger Name',
      fullNamePlaceholder: 'z. B. Faizan Tariq',
      businessNameLabel: 'Firmenname (optional)',
      businessNamePlaceholder: 'z. B. KarobarDesk',
      confirmPasswordLabel: 'Passwort bestätigen',
      confirmPasswordPlaceholder: 'Passwort wiederholen',
      createAccount: 'Kostenloses Konto erstellen',
      creatingAccount: 'Konto wird erstellt...',
      haveAccountPrompt: 'Bereits ein Konto vorhanden?',
      signInLink: 'Anmelden',
      errors: {
        nameRequired: 'Bitte geben Sie Ihren vollständigen Namen ein.',
        passwordMismatch: 'Die Passwörter stimmen nicht überein.',
      },
    },
    recovery: {
      title: 'Passwort zurücksetzen',
      subtitle: 'Geben Sie die E-Mail-Adresse Ihres Admin-Kontos ein, um einen Wiederherstellungslink zu erhalten.',
      emailLabel: 'E-Mail-Adresse',
      submit: 'Link senden',
      submitting: 'Wird gesendet...',
      backToLogin: 'Zurück zur Anmeldung',
      sentTitle: 'Posteingang prüfen',
      sentPrefix: 'Wir haben Anweisungen zum Zurücksetzen gesendet an',
      sentSuffix: 'Falls die Adresse registriert ist, trifft der Link in wenigen Minuten ein.',
      resend: 'Link erneut senden',
      resentConfirmation: 'Ein neuer Link wurde gesendet.',
    },
    handoff: {
      title: 'Angemeldet',
      subtitle: 'Ihre Admin-Sitzung ist aktiv und bereit für den Inventarbereich.',
      accountLabel: 'Konto',
      sessionLabel: 'Authentifiziert',
      rememberLabel: 'Speicherung',
      rememberActive: 'E-Mail für 30 Tage gespeichert',
      rememberSessionOnly: 'Nur aktuelle Sitzung',
      readyNote: 'Diese Ansicht ist bereit, mit Ihrer Zielseite verbunden zu werden, sobald Sie die Details bereitstellen.',
      signOut: 'Abmelden',
    },
    footer: {
      helpCenter: 'Hilfecenter',
      privacyPolicy: 'Datenschutz',
    },
    modals: {
      close: 'Schließen',
      help: {
        title: 'Admin-Hilfecenter',
        intro: 'Kurzanleitung für die Anmeldung im KarobarDesk-Inventarportal.',
        items: [
          {
            heading: 'Anmeldung mit Admin-E-Mail',
            body: 'Verwenden Sie Ihre zugewiesene Administrator-E-Mail und ein Passwort mit mindestens 6 Zeichen.',
          },
          {
            heading: 'Passwortwiederherstellung',
            body: 'Wählen Sie „Passwort vergessen?“ auf der Anmeldekarte, um einen Link zum Zurücksetzen anzufordern.',
          },
          {
            heading: '30 Tage merken',
            body: 'Diese Option speichert ausschließlich Ihre E-Mail-Adresse für 30 Tage im Browser. Passwörter werden niemals lokal gespeichert.',
          },
        ],
        contactLabel: 'IT-Support',
        contactValue: 'support@karobardesk.com',
      },
      privacy: {
        title: 'Datenschutzrichtlinie',
        intro: 'Wie Anmeldeinformationen und Browsereinstellungen in diesem Portal verarbeitet werden.',
        sections: [
          {
            heading: 'Lokaler Browserspeicher',
            body: 'Wenn „30 Tage angemeldet bleiben“ aktiviert ist, werden nur Ihre E-Mail-Adresse und ein Ablaufdatum gespeichert.',
          },
          {
            heading: 'Schutz der Zugangsdaten',
            body: 'Passwörter werden niemals im lokalen Speicher abgelegt oder in URLs übertragen.',
          },
          {
            heading: 'Zugriffskontrolle',
            body: 'Dieses Portal ist ausschließlich für autorisierte Inventarmitarbeiter bestimmt.',
          },
        ],
        updated: 'Stand Dezember 2026',
      },
    },
  },
};

export const SUPPORTED_LOCALES: Locale[] = ['en', 'fr', 'de'];
