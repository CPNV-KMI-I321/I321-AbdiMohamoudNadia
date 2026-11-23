import {validateId, validateIngredient} from '../validation.js';
import * as Ingredient from '../entities/Ingredient.js';

// Récupère et retourne la liste de tous les ingrédients
export function list(req, res) {
  res.status(200).json(Ingredient.findAll());
}
// Récupère un ingrédient à partir de son identifiant
export function get(req, res) {
  try {
    // Vérifie que l'identifiant transmis dans l'URL est valide
    const id = validateId(req.params.id);
    // Recherche l'ingrédient dans la base de données
    const ingredient = Ingredient.findById(id);
    // Si l'ingrédient n'existe pas, retourne une erreur 404
    if (!ingredient) {

      return res.status(404).json({error: 'Ingrédient introuvable.'});
    }
    // Si l'ingrédient existe, retourne ses informations
    return res.json(ingredient)
  } catch (error) {
    // Retourne le code d'erreur prévu par la validation,
    // ou 500 si une autre erreur survient
    return res.status(error.status || 500).json({
      error: error.message
    });
  }
}
// Crée un nouvel ingrédient
export function create(req, res) {
  try {
    // Vérifie et récupère les données envoyées par le client
    const data = validateIngredient(req.body);
    // Insère le nouvel ingrédient dans la base de données
    const newIngredient = Ingredient.create(data);
    // Indique l'adresse permettant de consulter le nouvel ingrédient
    res.location(`/api/ingredients/${newIngredient.id}`);
    // Retourne l'ingrédient créé avec le code HTTP 201
    return res.status(201).json(newIngredient);
  } catch (error) {
    // Retourne une erreur 400 si les données sont invalides,
    // ou 500 en cas d'autre erreur
    return res.status(error.status || 500).json({
      error: error.message
    });
  }
}

// Modifie un ingrédient existant
export function update(req, res) {
  try {
    // Vérifie l'identifiant transmis dans l'URL
    const id = validateId(req.params.id);
    // Vérifie les nouvelles données envoyées par le client
    const data = validateIngredient(req.body);
    // Effectue la modification dans la base de données
    const result = Ingredient.update(id, data);
    // Vérifie si un ingrédient a réellement été modifié
    // Si aucune ligne n'a changé, l'ingrédient n'existe pas
    if (result.changes === 0) {
      return res.status(404).json({
        error: 'Ingrédient introuvable.'
      });
    }
    // Récupère l'ingrédient avec ses nouvelles valeurs
    const ingredientUpdated = Ingredient.findById(id);
    // Retourne l'ingrédient modifié avec le code HTTP 200
    return res.status(200).json(ingredientUpdated);

  } catch (error) {
    // Retourne le code d'erreur prévu par la validation,
    // ou 500 si une autre erreur survient
    return res.status(error.status || 500).json({
      error: error.message
    });
  }
}

// Supprime un ingrédient à partir de son identifiant
export function remove(req, res) {
  try {
    // Vérifie que l'identifiant transmis dans l'URL est valide
    const id = validateId(req.params.id);
    // Supprime l'ingrédient de la base de données
    const result = Ingredient.remove(id);
    // Vérifie si un ingrédient a réellement été supprimé
    if (result.changes === 0) {
      return res.status(404).json({
        error: 'Ingrédient introuvable.'
      });
    }
    // Retourne le code 204 : suppression réussie, sans contenu
    return res.status(204).send();
    } catch (error) {
    // Retourne le code d'erreur prévu par la validation,
    // ou 500 si une autre erreur survient
    return res.status(error.status || 500).json({
      error: error.message
    });
  }
}

