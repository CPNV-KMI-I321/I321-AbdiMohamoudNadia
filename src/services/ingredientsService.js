import * as Ingredient from '../entities/Ingredient.js';
import { fail, validateId, validateIngredient } from '../validation.js';
import * as PizzaComposition from '../entities/PizzaComposition.js';


export function list() {
  //Le return sert à transmettre le résultat au contrôleur.
  return Ingredient.findAll();
}

export function get(id) {
  // Vérifie que l'ID reçu est valide.
  const validId = validateId(id);

  // Recherche l'ingrédient dans la base de données.
  const ingredient = Ingredient.findById(validId);

  // Si l'ingrédient n'existe pas, renvoie une erreur 404.
  if (!ingredient) {
    fail(404, 'Ingredient introuvable.');
  }

  // Retourne l'ingrédient trouvé.
  return ingredient;
}

export function create(body) {
  // Vérifie et prépare les données reçues.

  //On utilise data parce que validateIngredient(body) vérifie et nettoie les données reçues
  // avant de les transmettre à l'entité pour leur enregistrement dans la base de données.
  const data = validateIngredient(body);

  // Crée l'ingrédient dans la base de données.
  return Ingredient.create(data);
}
export function update(id, body) {
  // Vérifie que l'identifiant est valide.
  const validId = validateId(id);

  // Vérifie que l'ingrédient existe.
  const existing = Ingredient.findById(validId);

  if (!existing) {
    fail(404, 'Ingredient introuvable.');
  }

  // Vérifie et prépare les nouvelles données.
  const data = validateIngredient(body);

  // Met à jour l'ingrédient dans la base de données.
  return Ingredient.update(validId, data);
}

export function remove(id) {
  // Vérifie que l'identifiant est valide.
  const validId = validateId(id);

  // Vérifie que l'ingrédient existe.
  const existing = Ingredient.findById(validId);

  if (!existing) {
    fail(404, 'Ingredient introuvable.');
  }

  // Vérifie que l'ingrédient n'est utilisé par aucune pizza.
  if (PizzaComposition.isUsed(validId)) {
    fail(409, 'Cet ingrédient est utilisé par une ou plusieurs pizzas.');
  }

  // Supprime l'ingrédient.
  return Ingredient.remove(validId);
}

export function ensureExist(ids) {
  // Parcourt tous les identifiants reçus.
  for (const id of ids) {

    // Vérifie si l'ingrédient correspondant à cet identifiant existe.
    const ingredient = Ingredient.findById(id);

    // Si l'ingrédient n'existe pas, renvoie une erreur 400.
    if (!ingredient) {
      fail(400, `L'ingrédient avec l'identifiant ${id} n'existe pas.`);
    }
  }
}
