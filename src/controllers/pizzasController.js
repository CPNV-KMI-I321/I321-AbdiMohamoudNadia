import * as Pizza from '../entities/Pizza.js';
import {validateId, validatePizza} from '../validation.js';

export function list(req, res) {
  res.json(Pizza.findAll());
}

export function get(req, res) {
  try {
    // Récupère l'identifiant dans l'URL et vérifie qu'il est valide
    const id = validateId(req.params.id);
    // Demande à l'entité Pizza de rechercher la pizza dans SQLite
    const pizza = Pizza.findById(id);
    // Si aucune pizza ne correspond à cet identifiant
    if (pizza === undefined) {
      // Renvoie une erreur HTTP 404 : pizza non trouvée
      return res.status(404).json({
        error: "Pizza non trouvée"
      });
    }
    // Si la pizza existe, renvoie ses informations au client
    return res.json(pizza);
  } catch (error) {
    // Récupère l'erreur et renvoie son statut (400 ou 500)
    return res.status(error.status || 500).json({
      error: error.message
    });
  }
}

export function create(req, res) {
  try {
    //récupère les données envoyées par le client et vérifie qu'elles sont correctes.
    const data = validatePizza(req.body);
    //demande à l'entité de créer la pizza et récupère la pizza créée
    const newPizza = Pizza.create(data);
    //indique au client où retrouver la pizza créée
    res.location(`/api/pizzas/${newPizza.id}`);
    //renvoie la réponse (ressource créee)
    return res.status(201).json(newPizza);
  } catch (error) {
    console.error(error);
    return res.status(error.status || 500).json({
      error: error.message
    });
  }
}

export function update(req, res) {
  try {
    // Récupère et vérifie l'identifiant
    const id = validateId(req.params.id);

    // Récupère et valide les nouvelles données
    const data = validatePizza(req.body);

    // Demande à l'entité de modifier la pizza
    const result = Pizza.update(id, data);

    // Vérifie si une pizza existe avec cet identifiant
    if (result.changes === 0) {
      return res.status(404).json({
        error: "Pizza non trouvée"
      });
    }

    // Récupère la pizza modifiée
    const pizzaUpdated = Pizza.findById(id);

    // Renvoie la réponse au client
    return res.json(pizzaUpdated);

  } catch (error) {
    // Gère les erreurs de validation et les erreurs internes
    return res.status(error.status || 500).json({
      error: error.message
    });
  }
}
export function remove(req, res) {
  try {

    // Récupère et vérifie l'identifiant
    const id = validateId(req.params.id);
    // Demande à l'entité de supprimer la pizza
    const result = Pizza.remove(id);
    // Vérifie si une pizza a été supprimée
    if (result.changes === 0) {
      return res.status(404).json({
        error: "Pizza non trouvée"
      });
    }
    // Renvoie 204 : suppression réussie, sans contenu
    return res.status(204).send();
  } catch (error) {
    // Gère les erreurs de validation et les erreurs internes
    return res.status(error.status || 500).json({
      error: error.message
    });
  }
}

