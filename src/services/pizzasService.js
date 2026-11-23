import * as Pizza from '../entities/Pizza.js';
import * as IngredientsService from './ingredientsService.js';
import * as PizzaComposition from '../entities/PizzaComposition.js';
import { fail, validateId, validatePizza, validateIngredientIds } from '../validation.js';
import { db } from '../config/database.js';

// Récupère toutes les pizzas avec les identifiants de leurs ingrédients.
export function list() {
  // Récupère toutes les pizzas depuis la base de données.
  const pizzas = Pizza.findAll();

  // Pour chaque pizza, récupère les identifiants de ses ingrédients.
  return pizzas.map(pizza => ({
    ...pizza,
    ingredientIds: PizzaComposition.ingredientIds(pizza.id)
  }));
}

// Récupère une pizza avec les identifiants de ses ingrédients.
export function get(id) {
  // Vérifie que l'identifiant de la pizza est valide.
  const validId = validateId(id);

  // Recherche la pizza dans la base de données.
  const pizza = Pizza.findById(validId);

  // Si la pizza n'existe pas, renvoie une erreur 404.
  if (!pizza) {
    fail(404, 'Pizza introuvable.');
  }

  // Récupère les identifiants des ingrédients associés à cette pizza.
  const ingredientIds = PizzaComposition.ingredientIds(validId);

  // Retourne la pizza avec ses identifiants d'ingrédients.
  return {
    ...pizza,
    ingredientIds
  };
}


// Crée une pizza avec ses ingrédients.
export function create(body) {
  // Vérifie et prépare les données de la pizza.
  const data = validatePizza(body);

  // Vérifie que les identifiants des ingrédients sont valides et distincts.
  const ids = validateIngredientIds(body.ingredientIds);

  // Vérifie que tous les ingrédients existent.
  IngredientsService.ensureExist(ids);

  // Vérifie que le nom de la pizza n'est pas déjà utilisé.
  if (Pizza.findByName(data.name)) {
    fail(409, 'Une pizza porte déjà ce nom.');
  }

  // Commence une transaction dans la base de données.
  db.exec('BEGIN IMMEDIATE');
  try {
    // Crée la pizza dans la base de données.
    const pizza = Pizza.create(data);

    // Associe les ingrédients à la pizza.
    PizzaComposition.replace(pizza.id, ids);

    // Confirme toutes les modifications de la transaction.
    db.exec('COMMIT');

    // Retourne la pizza créée avec ses ingrédients.
    return {
      ...pizza,
      ingredientIds: ids
    };

  } catch (error) {
    // Annule toutes les modifications si une erreur survient.
    db.exec('ROLLBACK');

    // Transmet l'erreur pour qu'elle soit traitée par le gestionnaire d'erreurs.
    throw error;
  }
}

// Modifie une pizza et sa composition.
export function update(id, body) {
  // Vérifie que l'identifiant de la pizza est valide.
  const validId = validateId(id);

  // Vérifie et prépare les données de la pizza.
  const data = validatePizza(body);

  // Vérifie que les identifiants des ingrédients sont valides et distincts.
  const ids = validateIngredientIds(body.ingredientIds);

  // Commence une transaction.
  db.exec('BEGIN IMMEDIATE');

  try {
    // Vérifie que la pizza existe.
    const existing = Pizza.findById(validId);

    if (!existing) {
      fail(404, 'Pizza introuvable.');
    }

    // Vérifie que tous les ingrédients existent.
    IngredientsService.ensureExist(ids);

    // Vérifie que le nom n'est pas déjà utilisé par une autre pizza.
    const sameName = Pizza.findByName(data.name);

    if (sameName && sameName.id !== validId) {
      fail(409, 'Une pizza porte déjà ce nom.');
    }

    // Met à jour les informations de la pizza.
    const pizza = Pizza.update(validId, data);

    // Remplace les anciens ingrédients par les nouveaux.
    PizzaComposition.replace(validId, ids);

    // Confirme toutes les modifications.
    db.exec('COMMIT');

    // Retourne la pizza modifiée avec ses ingrédients.
    return {
      ...pizza,
      ingredientIds: ids
    };

  } catch (error) {
    // Annule toutes les modifications si une erreur survient.
    db.exec('ROLLBACK');

    // Transmet l'erreur au gestionnaire d'erreurs.
    throw error;
  }
}

// Supprime une pizza.
export function remove(id) {
  // Vérifie que l'identifiant est valide.
  const validId = validateId(id);

  // Supprime la pizza.
  // Si elle n'existe pas, renvoie une erreur 404.
  if (!Pizza.remove(validId)) {
    fail(404, 'Pizza introuvable.');
  }
}