// src/config/appConfig.ts
import { FEATURE_AVAILABILITY } from "./retiredFeatures";

export const APP_CONFIG = {
  appName: "Faso Propre",
  version: "1.0.0",
  description: "Application civique pour la propreté urbaine et les services citoyens.",

  // Liste des onglets et sections principales (chemins alignés sur les routes réelles)
  sections: [
    {
      name: "Accueil",
      path: "/",
      description: "Tableau de bord principal et vue d'ensemble."
    },
    {
      name: "Signalement",
      path: "/new-report",
      description: "Permet aux citoyens de signaler un problème urbain avec géolocalisation intégrée."
    },
    ...(FEATURE_AVAILABILITY.fasoYaar ? [{
      name: "Faso Yaar",
      path: "/faso-yaar",
      description: "Le marché local et commercial de l'application."
    }] : []),
    ...(FEATURE_AVAILABILITY.panier ? [{
      name: "Panier",
      path: "/panier",
      description: "Panier d'achat et commandes groupées."
    }] : []),
    {
      name: "Profil",
      path: "/profile",
      description: "Profil utilisateur, fidélité et paramètres."
    },
    { name: "Historique", path: "/reports", description: "Historique et suivi des signalements." },
    { name: "Espace Autorités / Agents", path: "/autorites", description: "Accès sécurisé des services publics à leurs signalements, filtres et changements de statut." },
    // Ajoute tes futurs onglets/sections simplement ici en respectant le format :
    // { name: "Nom", path: "/chemin", description: "Ce que ça fait" }
  ]
};
