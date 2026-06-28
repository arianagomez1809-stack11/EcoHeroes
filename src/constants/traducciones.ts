// src/constants/traducciones.ts
// Todas las traducciones de EcoHéroes

export type Idioma = "es" | "en" | "pt" | "fr";

export const TRADUCCIONES = {
  // ── HOME ──────────────────────────────────────────────
  hola: {
    es: (nombre: string) => `¡Hola, ${nombre}!`,
    en: (nombre: string) => `Hello, ${nombre}!`,
    pt: (nombre: string) => `Olá, ${nombre}!`,
    fr: (nombre: string) => `Bonjour, ${nombre}!`,
  },
  modoInvitado: {
    es: "Modo invitado",
    en: "Guest mode",
    pt: "Modo convidado",
    fr: "Mode invité",
  },
  diasSeguidos: {
    es: (n: number) => `🔥 ${n} días seguidos`,
    en: (n: number) => `🔥 ${n} days in a row`,
    pt: (n: number) => `🔥 ${n} dias seguidos`,
    fr: (n: number) => `🔥 ${n} jours de suite`,
  },
  ecoGuardian: {
    es: "EcoGuardián",
    en: "EcoGuardian",
    pt: "EcoGuardião",
    fr: "EcoGardien",
  },
  nivel: {
    es: (n: number) => `Nivel ${n}`,
    en: (n: number) => `Level ${n}`,
    pt: (n: number) => `Nível ${n}`,
    fr: (n: number) => `Niveau ${n}`,
  },
  retosMetaAnual: {
    es: (total: number, meta: number) => `${total} retos · Meta: ${meta}`,
    en: (total: number, meta: number) => `${total} challenges · Goal: ${meta}`,
    pt: (total: number, meta: number) => `${total} desafios · Meta: ${meta}`,
    fr: (total: number, meta: number) => `${total} défis · Objectif: ${meta}`,
  },
  retoDeHoy: {
    es: "RETO DE HOY",
    en: "TODAY'S CHALLENGE",
    pt: "DESAFIO DE HOJE",
    fr: "DÉFI DU JOUR",
  },
  cargandoReto: {
    es: "Cargando reto...",
    en: "Loading challenge...",
    pt: "Carregando desafio...",
    fr: "Chargement du défi...",
  },
  sinReto: {
    es: "Sin reto por hoy",
    en: "No challenge today",
    pt: "Sem desafio hoje",
    fr: "Pas de défi aujourd'hui",
  },
  yaLoHiciste: {
    es: "¡Ya lo hiciste hoy!",
    en: "Already done today!",
    pt: "Já feito hoje!",
    fr: "Déjà fait aujourd'hui !",
  },
  tomaFoto: {
    es: "Toma una foto para completarlo",
    en: "Take a photo to complete it",
    pt: "Tire uma foto para completar",
    fr: "Prenez une photo pour le compléter",
  },
  queHacemosHoy: {
    es: "¿Qué hacemos hoy?",
    en: "What do we do today?",
    pt: "O que fazemos hoje?",
    fr: "Que faisons-nous aujourd'hui ?",
  },
  tuImpacto: {
    es: "Tu impacto",
    en: "Your impact",
    pt: "Seu impacto",
    fr: "Ton impact",
  },
  co2Ahorrado: {
    es: "CO₂ ahorrado",
    en: "CO₂ saved",
    pt: "CO₂ economizado",
    fr: "CO₂ économisé",
  },
  retosCompletados: {
    es: "Retos completados",
    en: "Challenges completed",
    pt: "Desafios concluídos",
    fr: "Défis complétés",
  },

  // ── SECCIONES GRID ────────────────────────────────────
  aprender: {
    es: "Aprender",
    en: "Learn",
    pt: "Aprender",
    fr: "Apprendre",
  },
  juegos: {
    es: "Juegos",
    en: "Games",
    pt: "Jogos",
    fr: "Jeux",
  },
  porQueCuidar: {
    es: "¿Por qué debemos cuidar el ambiente?",
    en: "Why should we care for the environment?",
    pt: "Por que devemos cuidar do meio ambiente?",
    fr: "Pourquoi protéger l'environnement ?",
  },
  miArbol: {
    es: "Mi Árbol Guardián",
    en: "My Guardian Tree",
    pt: "Minha Árvore Guardiã",
    fr: "Mon Arbre Gardien",
  },

  // ── WELCOME ───────────────────────────────────────────
  eslogan: {
    es: "Pequeñas acciones, grandes cambios",
    en: "Small actions, big changes",
    pt: "Pequenas ações, grandes mudanças",
    fr: "Petites actions, grands changements",
  },
  subEslogan: {
    es: "¡Aprende jugando y protege nuestro hogar!",
    en: "Learn by playing and protect our home!",
    pt: "Aprenda brincando e proteja nosso lar!",
    fr: "Apprenez en jouant et protégez notre maison !",
  },
  comenzarAventura: {
    es: "¡Comenzar aventura!",
    en: "Start adventure!",
    pt: "Começar aventura!",
    fr: "Commencer l'aventure !",
  },
  misiones: {
    es: "Misiones",
    en: "Missions",
    pt: "Missões",
    fr: "Missions",
  },
  misionesDesc: {
    es: "Completa retos\ny ayuda al planeta",
    en: "Complete challenges\nand help the planet",
    pt: "Complete desafios\ne ajude o planeta",
    fr: "Relevez des défis\net aidez la planète",
  },
  logros: {
    es: "Logros",
    en: "Achievements",
    pt: "Conquistas",
    fr: "Succès",
  },
  logrosDesc: {
    es: "Gana medallas\ny desbloquea logros",
    en: "Earn medals\nand unlock achievements",
    pt: "Ganhe medalhas\ne desbloqueie conquistas",
    fr: "Gagnez des médailles\net débloquez des succès",
  },
  aprenderDesc: {
    es: "Descubre y aprende\nsobre el medio ambiente",
    en: "Discover and learn\nabout the environment",
    pt: "Descubra e aprenda\nsobre o meio ambiente",
    fr: "Découvrez et apprenez\nsur l'environnement",
  },

  // ── CONFIGURACIÓN ─────────────────────────────────────
  configuracion: {
    es: "Configuración",
    en: "Settings",
    pt: "Configurações",
    fr: "Paramètres",
  },
  personalizaExp: {
    es: "Personaliza tu experiencia EcoHéroe",
    en: "Customize your EcoHero experience",
    pt: "Personalize sua experiência EcoHerói",
    fr: "Personnalisez votre expérience EcoHéros",
  },
  sonido: {
    es: "Sonido",
    en: "Sound",
    pt: "Som",
    fr: "Son",
  },
  musica: {
    es: "Música",
    en: "Music",
    pt: "Música",
    fr: "Musique",
  },
  musicaSub: {
    es: "Música de fondo en la app",
    en: "Background music in the app",
    pt: "Música de fundo no app",
    fr: "Musique de fond dans l'app",
  },
  sonidos: {
    es: "Sonidos",
    en: "Sounds",
    pt: "Sons",
    fr: "Sons",
  },
  sonidosSub: {
    es: "Efectos de sonido en juegos",
    en: "Sound effects in games",
    pt: "Efeitos sonoros nos jogos",
    fr: "Effets sonores dans les jeux",
  },
  vibracion: {
    es: "Vibración",
    en: "Vibration",
    pt: "Vibração",
    fr: "Vibration",
  },
  vibracionSub: {
    es: "Vibrar al completar acciones",
    en: "Vibrate when completing actions",
    pt: "Vibrar ao concluir ações",
    fr: "Vibrer lors des actions",
  },
  idioma: {
    es: "Idioma",
    en: "Language",
    pt: "Idioma",
    fr: "Langue",
  },
  tuCuenta: {
    es: "Tu cuenta",
    en: "Your account",
    pt: "Sua conta",
    fr: "Ton compte",
  },
  idJugador: {
    es: "ID del jugador",
    en: "Player ID",
    pt: "ID do jogador",
    fr: "ID du joueur",
  },
  copiar: {
    es: "Copiar",
    en: "Copy",
    pt: "Copiar",
    fr: "Copier",
  },
  copiado: {
    es: "Copiado",
    en: "Copied",
    pt: "Copiado",
    fr: "Copié",
  },
  tocaCopiar: {
    es: "Toca para copiar tu ID único",
    en: "Tap to copy your unique ID",
    pt: "Toque para copiar seu ID único",
    fr: "Appuyez pour copier votre ID unique",
  },
  version: {
    es: "EcoHéroes · Versión 1.0.0",
    en: "EcoHeroes · Version 1.0.0",
    pt: "EcoHerói · Versão 1.0.0",
    fr: "EcoHéros · Version 1.0.0",
  },
cerrarSesion: {
    es: "Cerrar sesión",
    en: "Sign out",
    pt: "Sair",
    fr: "Se déconnecter",
  },
  cerrarSesionConfirm: {
    es: "¿Seguro que querés cerrar sesión?",
    en: "Are you sure you want to sign out?",
    pt: "Tem certeza de que deseja sair?",
    fr: "Voulez-vous vraiment vous déconnecter ?",
  },
  cancelar: {
    es: "Cancelar",
    en: "Cancel",
    pt: "Cancelar",
    fr: "Annuler",
  },
  error: {
    es: "Error",
    en: "Error",
    pt: "Erro",
    fr: "Erreur",
  },
  errorCerrarSesion: {
    es: "No se pudo cerrar sesión. Intentá de nuevo.",
    en: "Couldn't sign out. Please try again.",
    pt: "Não foi possível sair. Tente novamente.",
    fr: "Impossible de se déconnecter. Réessayez.",
  },
  cerrandoSesion: {
    es: "Cerrando sesión...",
    en: "Signing out...",
    pt: "Saindo...",
    fr: "Déconnexion...",
  },
  // ── LOGIN ─────────────────────────────────────────────
  loginGoogle: {
    es: "Continuar con Google",
    en: "Continue with Google",
    pt: "Continuar com Google",
    fr: "Continuer avec Google",
  },
  loginDivider: {
    es: "o",
    en: "or",
    pt: "ou",
    fr: "ou",
  },
  loginEmailPlaceholder: {
    es: "Introduce tu email",
    en: "Enter your email",
    pt: "Insira seu e-mail",
    fr: "Entrez votre email",
  },
  loginEmailHintExiste: {
    es: "Este correo ya tiene una cuenta.",
    en: "This email already has an account.",
    pt: "Este e-mail já tem uma conta.",
    fr: "Cet email a déjà un compte.",
  },
  loginEmailHintNuevo: {
    es: "Correo nuevo, puedes crear una cuenta.",
    en: "New email, you can create an account.",
    pt: "E-mail novo, você pode criar uma conta.",
    fr: "Nouvel email, vous pouvez créer un compte.",
  },
  loginContinuarEmail: {
    es: "Continuar con correo electrónico",
    en: "Continue with email",
    pt: "Continuar com e-mail",
    fr: "Continuer avec l'email",
  },
  loginNoTienesCuenta: {
    es: "¿No tienes cuenta?",
    en: "Don't have an account?",
    pt: "Não tem uma conta?",
    fr: "Pas encore de compte ?",
  },
  loginRegistrateAqui: {
    es: "Regístrate aquí",
    en: "Sign up here",
    pt: "Cadastre-se aqui",
    fr: "Inscrivez-vous ici",
  },
  loginInvitado: {
    es: "Continuar como invitado",
    en: "Continue as guest",
    pt: "Continuar como convidado",
    fr: "Continuer en tant qu'invité",
  },
  loginTerminos: {
    es: "Al continuar, aceptas los",
    en: "By continuing, you accept the",
    pt: "Ao continuar, você aceita os",
    fr: "En continuant, vous acceptez les",
  },
  loginTerminosLink: {
    es: "Términos de uso",
    en: "Terms of use",
    pt: "Termos de uso",
    fr: "Conditions d'utilisation",
  },
  // ── LOGIN: paso contraseña ────────────────────────────
  loginVolver: {
    es: "Volver",
    en: "Back",
    pt: "Voltar",
    fr: "Retour",
  },
  loginBienvenido: {
    es: "¡Bienvenido de vuelta!",
    en: "Welcome back!",
    pt: "Bem-vindo de volta!",
    fr: "Bon retour !",
  },
  loginPasswordPlaceholder: {
    es: "Contraseña",
    en: "Password",
    pt: "Senha",
    fr: "Mot de passe",
  },
  loginOlvidaste: {
    es: "¿Olvidaste tu contraseña?",
    en: "Forgot your password?",
    pt: "Esqueceu sua senha?",
    fr: "Mot de passe oublié ?",
  },
  loginEntrar: {
    es: "¡Entrar!",
    en: "Let's go!",
    pt: "Entrar!",
    fr: "C'est parti !",
  },
  // ── LOGIN: paso registro ──────────────────────────────
  loginCreaTuCuenta: {
    es: "¡Crea tu cuenta!",
    en: "Create your account!",
    pt: "Crie sua conta!",
    fr: "Créez votre compte !",
  },
  loginIngresaDatos: {
    es: "Ingresa tus datos para registrarte",
    en: "Enter your details to sign up",
    pt: "Insira seus dados para se cadastrar",
    fr: "Entrez vos informations pour vous inscrire",
  },
  loginCorreoPlaceholder: {
    es: "Correo electrónico",
    en: "Email address",
    pt: "E-mail",
    fr: "Adresse e-mail",
  },
  loginCreaPasswordPlaceholder: {
    es: "Crea una contraseña",
    en: "Create a password",
    pt: "Crie uma senha",
    fr: "Créez un mot de passe",
  },
  loginConfirmaPasswordPlaceholder: {
    es: "Confirma tu contraseña",
    en: "Confirm your password",
    pt: "Confirme sua senha",
    fr: "Confirmez votre mot de passe",
  },
  loginCrearCuenta: {
    es: "¡Crear cuenta!",
    en: "Create account!",
    pt: "Criar conta!",
    fr: "Créer le compte !",
  },
  loginYaTienesCuenta: {
    es: "¿Ya tienes cuenta?",
    en: "Already have an account?",
    pt: "Já tem uma conta?",
    fr: "Vous avez déjà un compte ?",
  },
  loginIniciarSesion: {
    es: "Inicia sesión",
    en: "Log in",
    pt: "Entrar",
    fr: "Se connecter",
  },
  // ── LOGIN: recuperar contraseña ───────────────────────
  loginRecupera: {
    es: "Recupera tu contraseña",
    en: "Recover your password",
    pt: "Recupere sua senha",
    fr: "Récupérez votre mot de passe",
  },
  loginRecuperaDesc: {
    es: "Escribe tu correo y te enviaremos un enlace para crear una nueva contraseña.",
    en: "Enter your email and we'll send you a link to reset your password.",
    pt: "Digite seu e-mail e enviaremos um link para criar uma nova senha.",
    fr: "Entrez votre email et nous vous enverrons un lien pour réinitialiser votre mot de passe.",
  },
  loginEnviarEnlace: {
    es: "Enviar enlace de recuperación",
    en: "Send recovery link",
    pt: "Enviar link de recuperação",
    fr: "Envoyer le lien de récupération",
  },
  loginRevisaCorreo: {
    es: "¡Revisa tu correo!",
    en: "Check your email!",
    pt: "Verifique seu e-mail!",
    fr: "Vérifiez votre email !",
  },
  loginRevisaCorreoDesc: {
    es: (email: string) =>
      `Te enviamos un enlace a ${email} para restablecer tu contraseña. Si no lo ves, revisa también la carpeta de spam.`,
    en: (email: string) =>
      `We sent a link to ${email} to reset your password. If you don't see it, check your spam folder.`,
    pt: (email: string) =>
      `Enviamos um link para ${email} para redefinir sua senha. Se não encontrar, verifique a pasta de spam.`,
    fr: (email: string) =>
      `Nous avons envoyé un lien à ${email} pour réinitialiser votre mot de passe. Si vous ne le voyez pas, vérifiez vos spams.`,
  },
  loginVolverInicio: {
    es: "Volver al inicio",
    en: "Back to start",
    pt: "Voltar ao início",
    fr: "Retour au début",
  },
  // ── LOGIN: errores ────────────────────────────────────
  loginErrorCorreoVacio: {
    es: "Ingresa tu correo electrónico",
    en: "Enter your email address",
    pt: "Insira seu e-mail",
    fr: "Entrez votre adresse e-mail",
  },
  loginErrorCorreoInvalido: {
    es: "Correo no válido",
    en: "Invalid email",
    pt: "E-mail inválido",
    fr: "Email invalide",
  },
  loginErrorPasswordVacio: {
    es: "Ingresa tu contraseña",
    en: "Enter your password",
    pt: "Insira sua senha",
    fr: "Entrez votre mot de passe",
  },
  loginErrorPasswordCorta: {
    es: "La contraseña debe tener al menos 6 caracteres",
    en: "Password must be at least 6 characters",
    pt: "A senha deve ter pelo menos 6 caracteres",
    fr: "Le mot de passe doit contenir au moins 6 caractères",
  },
  loginErrorPasswordNoCoincide: {
    es: "Las contraseñas no coinciden",
    en: "Passwords do not match",
    pt: "As senhas não coincidem",
    fr: "Les mots de passe ne correspondent pas",
  },
  loginErrorPasswordIncorrecta: {
    es: "Contraseña incorrecta. Inténtalo de nuevo",
    en: "Incorrect password. Please try again",
    pt: "Senha incorreta. Tente novamente",
    fr: "Mot de passe incorrect. Réessayez",
  },
  loginErrorCorreoRegistrado: {
    es: "Este correo ya está registrado",
    en: "This email is already registered",
    pt: "Este e-mail já está cadastrado",
    fr: "Cet email est déjà enregistré",
  },
  loginErrorCorreoNoEncontrado: {
    es: "No encontramos una cuenta con ese correo",
    en: "We couldn't find an account with that email",
    pt: "Não encontramos uma conta com esse e-mail",
    fr: "Aucun compte trouvé avec cet email",
  },
  loginErrorGoogle: {
    es: "Error al iniciar con Google",
    en: "Error signing in with Google",
    pt: "Erro ao entrar com Google",
    fr: "Erreur de connexion avec Google",
  },
  loginErrorInvitado: {
    es: "Error al entrar como invitado",
    en: "Error signing in as guest",
    pt: "Erro ao entrar como convidado",
    fr: "Erreur de connexion en tant qu'invité",
  },
  loginErrorGeneral: {
    es: "Algo salió mal, intenta de nuevo",
    en: "Something went wrong, please try again",
    pt: "Algo deu errado, tente novamente",
    fr: "Une erreur s'est produite, réessayez",
  },
  loginCrearPasswordVacio: {
    es: "Crea una contraseña",
    en: "Create a password",
    pt: "Crie uma senha",
    fr: "Créez un mot de passe",
  },
  // ── RETOS ─────────────────────────────────────────────
  retosHeaderTitulo: {
    es: "Reto Eco del Día",
    en: "Eco Challenge of the Day",
    pt: "Desafio Eco do Dia",
    fr: "Défi Éco du Jour",
  },
  retosHeaderSubtitulo: {
    es: "Cuida el planeta con pequeñas acciones",
    en: "Care for the planet with small actions",
    pt: "Cuide do planeta com pequenas ações",
    fr: "Prenez soin de la planète avec de petites actions",
  },
  retosCargando: {
    es: "Cargando reto del día...",
    en: "Loading today's challenge...",
    pt: "Carregando desafio do dia...",
    fr: "Chargement du défi du jour...",
  },
  retosSinReto: {
    es: "No hay reto para hoy todavía",
    en: "No challenge for today yet",
    pt: "Ainda não há desafio para hoje",
    fr: "Pas encore de défi pour aujourd'hui",
  },
  retosDiasSeguidos: {
    es: "días seguidos",
    en: "days in a row",
    pt: "dias seguidos",
    fr: "jours de suite",
  },
  retosMejorRacha: {
    es: "Mejor racha",
    en: "Best streak",
    pt: "Melhor sequência",
    fr: "Meilleure série",
  },
  retosTotalRetos: {
    es: "Total retos",
    en: "Total challenges",
    pt: "Total de desafios",
    fr: "Total défis",
  },
  retosTuEvidencia: {
    es: "Tu evidencia",
    en: "Your evidence",
    pt: "Sua evidência",
    fr: "Votre preuve",
  },
  retosRepetirFoto: {
    es: "Repetir foto",
    en: "Retake photo",
    pt: "Repetir foto",
    fr: "Reprendre la photo",
  },
  retosTomarFoto: {
    es: "Tomar foto del reto",
    en: "Take a photo of the challenge",
    pt: "Tirar foto do desafio",
    fr: "Prendre une photo du défi",
  },
  retosFotoSub: {
    es: "La foto se guardará en tu dispositivo",
    en: "The photo will be saved on your device",
    pt: "A foto será salva no seu dispositivo",
    fr: "La photo sera sauvegardée sur votre appareil",
  },
  retosLoHice: {
    es: "¡Lo hice!",
    en: "I did it!",
    pt: "Eu fiz!",
    fr: "Je l'ai fait !",
  },
  retosCompletadoTitulo: {
    es: "¡Reto completado!",
    en: "Challenge completed!",
    pt: "Desafio concluído!",
    fr: "Défi complété !",
  },
  retosCompletadoSub: {
    es: "Vuelve mañana para el siguiente reto",
    en: "Come back tomorrow for the next challenge",
    pt: "Volte amanhã para o próximo desafio",
    fr: "Revenez demain pour le prochain défi",
  },
  retosRachaActual: {
    es: (n: number) => `Racha actual: ${n} días`,
    en: (n: number) => `Current streak: ${n} days`,
    pt: (n: number) => `Sequência atual: ${n} dias`,
    fr: (n: number) => `Série actuelle : ${n} jours`,
  },
  retosDiaDeAnio: {
    es: (n: number) => `Día ${n} de 365`,
    en: (n: number) => `Day ${n} of 365`,
    pt: (n: number) => `Dia ${n} de 365`,
    fr: (n: number) => `Jour ${n} sur 365`,
  },
  retosBarraLabel: {
    es: (n: number) => `${n} retos completados este año`,
    en: (n: number) => `${n} challenges completed this year`,
    pt: (n: number) => `${n} desafios concluídos este ano`,
    fr: (n: number) => `${n} défis complétés cette année`,
  },
  retosPermisoTitulo: {
    es: "Permiso necesario",
    en: "Permission required",
    pt: "Permissão necessária",
    fr: "Permission requise",
  },
  retosPermisoDesc: {
    es: "Necesitamos acceso a tu cámara.",
    en: "We need access to your camera.",
    pt: "Precisamos de acesso à sua câmera.",
    fr: "Nous avons besoin d'accéder à votre caméra.",
  },
  retosCompletadoAlertTitulo: {
    es: "¡Reto completado!",
    en: "Challenge completed!",
    pt: "Desafio concluído!",
    fr: "Défi complété !",
  },
  retosCompletadoAlertMsg: {
    es: (n: number) => `¡Increíble! Llevas ${n} ${n === 1 ? "día" : "días"} seguidos cuidando el planeta`,
    en: (n: number) => `Amazing! You've been caring for the planet for ${n} ${n === 1 ? "day" : "days"} in a row`,
    pt: (n: number) => `Incrível! Você já cuida do planeta há ${n} ${n === 1 ? "dia" : "dias"} seguidos`,
    fr: (n: number) => `Incroyable ! Vous prenez soin de la planète depuis ${n} jour${n === 1 ? "" : "s"} de suite`,
  },
  retosCompletadoAlertBtn: {
    es: "¡Genial!",
    en: "Awesome!",
    pt: "Ótimo!",
    fr: "Super !",
  },
  retosErrorTitulo: {
    es: "Error",
    en: "Error",
    pt: "Erro",
    fr: "Erreur",
  },
  retosErrorDesc: {
    es: "No pudimos guardar tu reto. Intenta de nuevo.",
    en: "We couldn't save your challenge. Please try again.",
    pt: "Não foi possível salvar seu desafio. Tente novamente.",
    fr: "Nous n'avons pas pu sauvegarder votre défi. Réessayez.",
  },

  // ── APRENDER ──────────────────────────────────────────
  aprenderIntro: {
    es: "Explora temas ambientales, ve videos, responde quizzes y descubre datos curiosos del planeta",
    en: "Explore environmental topics, watch videos, answer quizzes, and discover fun facts about the planet",
    pt: "Explore temas ambientais, veja vídeos, responda quizzes e descubra curiosidades sobre o planeta",
    fr: "Explorez des thèmes environnementaux, regardez des vidéos, répondez à des quiz et découvrez des faits insolites sur la planète",
  },
  aprenderCargandoProgreso: {
    es: "Cargando progreso...",
    en: "Loading progress...",
    pt: "Carregando progresso...",
    fr: "Chargement de la progression...",
  },
  aprenderCompletada: {
    es: "Completada",
    en: "Completed",
    pt: "Concluída",
    fr: "Terminée",
  },
  aprenderSinCompletar: {
    es: "Sin completar",
    en: "Not completed",
    pt: "Não concluída",
    fr: "Non terminée",
  },
  aprenderHecho: {
    es: "Hecho",
    en: "Done",
    pt: "Feito",
    fr: "Fait",
  },
  aprenderPendiente: {
    es: "Pendiente",
    en: "Pending",
    pt: "Pendente",
    fr: "En attente",
  },
  aprenderIniciarLeccion: {
    es: "Iniciar lección",
    en: "Start lesson",
    pt: "Iniciar lição",
    fr: "Commencer la leçon",
  },
  aprenderRepasarLeccion: {
    es: "Repasar lección",
    en: "Review lesson",
    pt: "Revisar lição",
    fr: "Revoir la leçon",
  },
  aprenderCatAgua: {
    es: "Agua",
    en: "Water",
    pt: "Água",
    fr: "Eau",
  },
  aprenderCatReciclaje: {
    es: "Reciclaje",
    en: "Recycling",
    pt: "Reciclagem",
    fr: "Recyclage",
  },
  aprenderCatEnergia: {
    es: "Energía",
    en: "Energy",
    pt: "Energia",
    fr: "Énergie",
  },
  aprenderCatContaminacion: {
    es: "Contaminación",
    en: "Pollution",
    pt: "Poluição",
    fr: "Pollution",
  },
  aprenderCatBiodiversidad: {
    es: "Biodiversidad",
    en: "Biodiversity",
    pt: "Biodiversidade",
    fr: "Biodiversité",
  },
  aprenderCatCarbono: {
    es: "Huella de Carbono",
    en: "Carbon Footprint",
    pt: "Pegada de Carbono",
    fr: "Empreinte Carbone",
  },
  aprenderDescAgua: {
    es: "El agua es el recurso más esencial para toda forma de vida en nuestro planeta, \nSolo el 3% del agua en la Tierra es dulce y la mayor parte está congelada en los polos.\nAprenderás el ciclo del agua, su contaminación y cómo los ecosistemas dependen de ella.\nDescubrirás hábitos simples para ahorrar litros de agua en tu hogar cada día.\nLos océanos producen el 50% del oxígeno que respiramos: cuidar el agua es cuidar el aire.\nPequeñas decisiones cotidianas pueden salvar este recurso vital para las generaciones futuras.",
    en: "Water is the most essential resource for all life on our planet.\nOnly 3% of Earth's water is fresh, and most of it is frozen at the poles.\nYou'll learn about the water cycle, pollution, and how ecosystems depend on it.\nYou'll discover simple habits to save liters of water at home every day.\nOceans produce 50% of the oxygen we breathe: caring for water means caring for the air.\nSmall daily decisions can save this vital resource for future generations.",
    pt: "A água é o recurso mais essencial para toda forma de vida em nosso planeta.\nApenas 3% da água da Terra é doce e a maior parte está congelada nos polos.\nVocê vai aprender sobre o ciclo da água, sua poluição e como os ecossistemas dependem dela.\nVocê vai descobrir hábitos simples para economizar litros de água em casa todos os dias.\nOs oceanos produzem 50% do oxigênio que respiramos: cuidar da água é cuidar do ar.\nPequenas decisões do dia a dia podem salvar esse recurso vital para as gerações futuras.",
    fr: "L'eau est la ressource la plus essentielle pour toute forme de vie sur notre planète.\nSeulement 3 % de l'eau sur Terre est douce, et la majeure partie est gelée aux pôles.\nVous découvrirez le cycle de l'eau, sa pollution et comment les écosystèmes en dépendent.\nVous découvrirez des habitudes simples pour économiser des litres d'eau chez vous chaque jour.\nLes océans produisent 50 % de l'oxygène que nous respirons : protéger l'eau, c'est protéger l'air.\nDe petites décisions quotidiennes peuvent sauver cette ressource vitale pour les générations futures.",
  },
  aprenderDescReciclaje: {
    es: "Reciclar es transformar materiales usados en nuevos recursos, reduciendo el desperdicio.\nAprenderás a separar correctamente plástico, papel, vidrio y residuos orgánicos en casa.\nEl plástico tarda 500 años en degradarse: reducir su uso es más poderoso que reciclarlo.\nEl compostaje convierte tus restos de comida en abono natural para plantas y jardines.\nEl upcycling y la economía circular te muestran cómo crear valor a partir de lo descartado.\nCon creatividad puedes convertirte en un agente de cambio real desde tu propio hogar.",
    en: "Recycling means turning used materials into new resources, reducing waste.\nYou'll learn to properly sort plastic, paper, glass, and organic waste at home.\nPlastic takes 500 years to break down: reducing its use is more powerful than recycling it.\nComposting turns your food scraps into natural fertilizer for plants and gardens.\nUpcycling and the circular economy show you how to create value from what's discarded.\nWith creativity, you can become a real agent of change right from your own home.",
    pt: "Reciclar é transformar materiais usados em novos recursos, reduzindo o desperdício.\nVocê vai aprender a separar corretamente plástico, papel, vidro e resíduos orgânicos em casa.\nO plástico leva 500 anos para se degradar: reduzir seu uso é mais poderoso do que reciclá-lo.\nA compostagem transforma seus restos de comida em adubo natural para plantas e jardins.\nO upcycling e a economia circular mostram como criar valor a partir do que é descartado.\nCom criatividade, você pode se tornar um verdadeiro agente de mudança a partir de casa.",
    fr: "Recycler, c'est transformer des matériaux usagés en nouvelles ressources, en réduisant les déchets.\nVous apprendrez à bien trier le plastique, le papier, le verre et les déchets organiques chez vous.\nLe plastique met 500 ans à se dégrader : réduire son usage est plus efficace que le recycler.\nLe compostage transforme vos restes alimentaires en engrais naturel pour plantes et jardins.\nLe surcyclage et l'économie circulaire vous montrent comment créer de la valeur à partir des déchets.\nAvec de la créativité, vous pouvez devenir un véritable acteur du changement depuis votre maison.",
  },
  aprenderDescEnergia: {
    es: "La energía mueve el mundo, pero no toda se produce con el mismo impacto ambiental.\nConoce las fuentes renovables: solar, eólica, hidráulica y geotérmica, y cómo nos benefician.\nEntenderás por qué los combustibles fósiles son la principal causa del cambio climático actual.\nCambiar a bombillas LED puede reducir el consumo energético de tu casa hasta un 80%.\nLas ciudades del futuro ya se diseñan con techos solares, bicicletas y baterías comunitarias.\nTú puedes ser parte de la transición energética tomando decisiones más limpias cada día.",
    en: "Energy powers the world, but not all of it is produced with the same environmental impact.\nLearn about renewable sources: solar, wind, hydro, and geothermal, and how they benefit us.\nYou'll understand why fossil fuels are the main cause of today's climate change.\nSwitching to LED bulbs can cut your home's energy use by up to 80%.\nThe cities of the future are already being designed with solar roofs, bikes, and community batteries.\nYou can be part of the energy transition by making cleaner choices every day.",
    pt: "A energia move o mundo, mas nem toda é produzida com o mesmo impacto ambiental.\nConheça as fontes renováveis: solar, eólica, hidráulica e geotérmica, e como elas nos beneficiam.\nVocê vai entender por que os combustíveis fósseis são a principal causa das mudanças climáticas atuais.\nTrocar por lâmpadas LED pode reduzir o consumo de energia da sua casa em até 80%.\nAs cidades do futuro já estão sendo projetadas com telhados solares, bicicletas e baterias comunitárias.\nVocê pode fazer parte da transição energética tomando decisões mais limpas todos os dias.",
    fr: "L'énergie fait tourner le monde, mais elle n'a pas toujours le même impact environnemental.\nDécouvrez les sources renouvelables : solaire, éolienne, hydraulique et géothermique, et leurs bénéfices.\nVous comprendrez pourquoi les combustibles fossiles sont la principale cause du changement climatique actuel.\nPasser aux ampoules LED peut réduire la consommation d'énergie de votre maison jusqu'à 80 %.\nLes villes du futur sont déjà conçues avec des toits solaires, des vélos et des batteries communautaires.\nVous pouvez participer à la transition énergétique en faisant des choix plus propres chaque jour.",
  },
  aprenderDescContaminacion: {
    es: "La contaminación afecta el aire, el agua, el suelo y hasta el silencio que nos rodea.\nDescubrirás los tipos de contaminación: smog, pesticidas, plásticos y contaminación sonora.\nRespirar aire contaminado aumenta hasta 3 veces el riesgo de enfermedades respiratorias.\nLos pesticidas amenazan a las abejas, responsables del 75% de nuestra producción de alimentos.\nCada persona tiene el poder de reducir su impacto con decisiones cotidianas y conscientes.\nJuntos podemos mejorar la calidad del aire, el suelo y el agua para el futuro del planeta.",
    en: "Pollution affects the air, water, soil, and even the silence around us.\nYou'll discover the types of pollution: smog, pesticides, plastics, and noise pollution.\nBreathing polluted air increases the risk of respiratory diseases up to threefold.\nPesticides threaten bees, which are responsible for 75% of our food production.\nEvery person has the power to reduce their impact through conscious daily choices.\nTogether we can improve air, soil, and water quality for the planet's future.",
    pt: "A poluição afeta o ar, a água, o solo e até o silêncio que nos rodeia.\nVocê vai descobrir os tipos de poluição: smog, agrotóxicos, plásticos e poluição sonora.\nRespirar ar poluído aumenta até 3 vezes o risco de doenças respiratórias.\nOs agrotóxicos ameaçam as abelhas, responsáveis por 75% da nossa produção de alimentos.\nCada pessoa tem o poder de reduzir seu impacto com decisões conscientes no dia a dia.\nJuntos podemos melhorar a qualidade do ar, do solo e da água para o futuro do planeta.",
    fr: "La pollution affecte l'air, l'eau, le sol et même le silence qui nous entoure.\nVous découvrirez les types de pollution : smog, pesticides, plastiques et pollution sonore.\nRespirer un air pollué multiplie jusqu'à 3 fois le risque de maladies respiratoires.\nLes pesticides menacent les abeilles, responsables de 75 % de notre production alimentaire.\nChaque personne a le pouvoir de réduire son impact par des choix quotidiens conscients.\nEnsemble, nous pouvons améliorer la qualité de l'air, du sol et de l'eau pour l'avenir de la planète.",
  },
  aprenderDescBiodiversidad: {
    es: "La biodiversidad es la red de vida que sostiene todos los ecosistemas de la Tierra.\nExisten entre 8 y 10 millones de especies, pero solo conocemos el 20% de ellas.\nMás de 40,000 especies están en peligro: aprende qué las amenaza y cómo ayudar.\nLos bosques tropicales cubren el 7% del planeta pero albergan el 50% de las especies.\nPlantar árboles nativos y crear jardines para abejas tiene un impacto local enorme.\nConservar la naturaleza empieza en tu barrio y se extiende a todo el planeta vivo.",
    en: "Biodiversity is the web of life that sustains every ecosystem on Earth.\nThere are between 8 and 10 million species, but we only know about 20% of them.\nMore than 40,000 species are endangered: learn what threatens them and how to help.\nTropical forests cover just 7% of the planet but host 50% of all species.\nPlanting native trees and creating bee gardens has a huge local impact.\nConserving nature starts in your neighborhood and extends to the whole living planet.",
    pt: "A biodiversidade é a rede de vida que sustenta todos os ecossistemas da Terra.\nExistem entre 8 e 10 milhões de espécies, mas conhecemos apenas 20% delas.\nMais de 40.000 espécies estão em risco: aprenda o que as ameaça e como ajudar.\nAs florestas tropicais cobrem 7% do planeta, mas abrigam 50% das espécies.\nPlantar árvores nativas e criar jardins para abelhas tem um impacto local enorme.\nConservar a natureza começa no seu bairro e se estende a todo o planeta vivo.",
    fr: "La biodiversité est le réseau du vivant qui soutient tous les écosystèmes de la Terre.\nIl existe entre 8 et 10 millions d'espèces, mais nous n'en connaissons que 20 %.\nPlus de 40 000 espèces sont menacées : découvrez ce qui les menace et comment aider.\nLes forêts tropicales couvrent 7 % de la planète mais abritent 50 % des espèces.\nPlanter des arbres locaux et créer des jardins pour les abeilles a un impact local énorme.\nProtéger la nature commence dans votre quartier et s'étend à toute la planète vivante.",
  },
  aprenderDescCarbono: {
    es: "La huella de carbono mide el impacto real de nuestras actividades sobre el clima global.\nDesde lo que comemos hasta cómo nos movemos, todo genera emisiones de CO₂ acumulables.\nEl promedio global es 4 toneladas por persona, pero debería bajar a menos de 2 toneladas.\nConocerás cómo compensar tus emisiones: árboles, manglares y energías limpias son clave.\nEntender el cambio climático te ayuda a tomar decisiones más informadas en tu vida diaria.\nReducir tu huella es uno de los gestos más poderosos para el futuro de nuestro planeta.",
    en: "Your carbon footprint measures the real impact of our activities on the global climate.\nFrom what we eat to how we get around, everything generates CO₂ emissions that add up.\nThe global average is 4 tons per person, but it should drop to under 2 tons.\nYou'll learn how to offset your emissions: trees, mangroves, and clean energy are key.\nUnderstanding climate change helps you make more informed decisions in daily life.\nReducing your footprint is one of the most powerful actions for our planet's future.",
    pt: "A pegada de carbono mede o impacto real das nossas atividades sobre o clima global.\nDesde o que comemos até como nos deslocamos, tudo gera emissões de CO₂ que se acumulam.\nA média global é de 4 toneladas por pessoa, mas deveria cair para menos de 2 toneladas.\nVocê vai aprender a compensar suas emissões: árvores, manguezais e energias limpas são essenciais.\nEntender as mudanças climáticas ajuda você a tomar decisões mais conscientes no dia a dia.\nReduzir sua pegada é um dos gestos mais poderosos para o futuro do nosso planeta.",
    fr: "L'empreinte carbone mesure l'impact réel de nos activités sur le climat mondial.\nDe ce que nous mangeons à nos déplacements, tout génère des émissions de CO₂ cumulables.\nLa moyenne mondiale est de 4 tonnes par personne, mais elle devrait descendre sous 2 tonnes.\nVous apprendrez à compenser vos émissions : arbres, mangroves et énergies propres sont essentiels.\nComprendre le changement climatique vous aide à prendre des décisions plus éclairées au quotidien.\nRéduire votre empreinte est l'un des gestes les plus puissants pour l'avenir de notre planète.",
  },

  // ── JUEGOS ────────────────────────────────────────────
  juegosHeaderSub: {
    es: "Aprende jugando",
    en: "Learn by playing",
    pt: "Aprenda brincando",
    fr: "Apprends en jouant",
  },
  juegosTriviaTitulo: {
    es: "Curiosidades",
    en: "Fun Facts",
    pt: "Curiosidades",
    fr: "Anecdotes",
  },
  juegosTriviaDescripcion: {
    es: "Pon a prueba tus conocimientos sobre el medio ambiente",
    en: "Put your environmental knowledge to the test",
    pt: "Teste seus conhecimentos sobre o meio ambiente",
    fr: "Mets tes connaissances sur l'environnement à l'épreuve",
  },
  juegosParejasTitulo: {
    es: "Memoria Verde",
    en: "Green Memory",
    pt: "Memória Verde",
    fr: "Mémoire Verte",
  },
  juegosParejasDescripcion: {
    es: "Encuentra los pares de cartas con temas ecológicos",
    en: "Find the matching pairs of eco-themed cards",
    pt: "Encontre os pares de cartas com temas ecológicos",
    fr: "Trouve les paires de cartes sur des thèmes écologiques",
  },
  juegosRelacionarTitulo: {
    es: "Conecta Ideas",
    en: "Connect Ideas",
    pt: "Conecte Ideias",
    fr: "Connecte les Idées",
  },
  juegosRelacionarDescripcion: {
    es: "Une cada concepto con su definición correcta",
    en: "Match each concept with its correct definition",
    pt: "Ligue cada conceito à sua definição correta",
    fr: "Associe chaque concept à sa bonne définition",
  },
  juegosDisponible: {
    es: "Disponible",
    en: "Available",
    pt: "Disponível",
    fr: "Disponible",
  },
  juegosProximamente: {
    es: "¡Más juegos llegan pronto!",
    en: "More games coming soon!",
    pt: "Mais jogos chegando em breve!",
    fr: "Plus de jeux arrivent bientôt !",
  },
} as const;

// Helper para textos simples (sin parámetros)
type TraduccionSimple = Record<Idioma, string>;
type TraduccionFn = Record<Idioma, (...args: any[]) => string>;

export function t(
  clave: keyof typeof TRADUCCIONES,
  idioma: Idioma,
  ...args: any[]
): string {
  const entrada = TRADUCCIONES[clave] as TraduccionSimple | TraduccionFn;
  const valor = entrada[idioma] ?? (entrada as TraduccionSimple)["es"];
  if (typeof valor === "function") return valor(...args);
  return valor as string;
}