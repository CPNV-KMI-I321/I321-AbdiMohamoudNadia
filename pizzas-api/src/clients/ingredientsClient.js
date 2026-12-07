import { fail } from '../validation.js';

// Vérifie que les ingrédients existent dans l'API Ingrédients.
export async function ensureExist(ids) {

  // Récupère l'adresse de l'API depuis les variables d'environnement.
  // Si aucune adresse n'est définie, utilise localhost:3002.
  const baseUrl = (
      process.env.INGREDIENTS_API_URL || 'http://localhost:3002'
  ).replace(/\/+$/, '');

  // Récupère le délai maximum d'attente.
  // Par défaut : 2000 millisecondes (2 secondes).
  const timeoutMs = Number(process.env.HTTP_TIMEOUT_MS ?? 2000);

  // Parcourt chaque identifiant d'ingrédient.
  for (const id of ids) {

    let response;

    // Effectue l'appel HTTP vers l'API Ingrédients.
    try {
      response = await fetch(`${baseUrl}/api/ingredients/${id}`, {
        // Interrompt automatiquement la requête si le délai est dépassé.
        signal: AbortSignal.timeout(timeoutMs)
      });

    } catch (error) {
      // Si l'API est inaccessible ou si la requête expire, renvoie 503.
      fail(503, 'Impossible de contacter le service Ingrédients.');
    }

    // Si l'ingrédient n'existe pas dans l'autre API, renvoie 400.
    if (response.status === 404) {
      fail(400, `L'ingrédient ${id} n'existe pas.`);
    }

    // Toute autre réponse HTTP non réussie provoque une erreur 503.
    if (!response.ok) {
      fail(503, 'Le service Ingrédients a renvoyé une réponse invalide.');
    }

    let ingredient;

    // Essaie de lire la réponse au format JSON.
    try {
      ingredient = await response.json();

    } catch (error) {
      // Si la réponse n'est pas un JSON valide, renvoie 503.
      fail(503, 'La réponse du service Ingrédients est invalide.');
    }

    // Vérifie que le JSON contient bien l'identifiant demandé.
    if (
        !ingredient ||
        typeof ingredient !== 'object' ||
        ingredient.id !== id
    ) {
      fail(503, 'L’identifiant reçu ne correspond pas à celui demandé.');
    }
  }
}

/*
fetch()
Permet d'envoyer une requête HTTP vers une autre API

await: attend que la réponse arrive avant de continuer.

AbortSignal.timeout(): Si l'API ne répond pas dans les X secondes, la requête est interrompue.

response.json(): Transforme la réponse JSON reçue en objet JavaScript.
 */