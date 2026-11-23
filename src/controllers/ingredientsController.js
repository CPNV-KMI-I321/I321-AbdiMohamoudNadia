import * as IngredientsService from '../services/ingredientsService.js';

export function list(req, res) {
  // Ici, res.json() prend le résultat du service et l'envoie au client sous forme de réponse JSON.
  res.json(IngredientsService.list());
}

export function get(req, res) {
  // On récupère l'ingrédient depuis le service.
  const ingredient = IngredientsService.get(req.params.id);

  // On envoie cet ingrédient au client.
  res.json(ingredient);
}

export function create(req, res) {
  // On demande au service de vérifier les données et de créer l'ingrédient.
  const ingredient = IngredientsService.create(req.body);

  // On envoie l'ingrédient créé au client avec le statut 201.
  res.location(`/api/ingredients/${ingredient.id}`).status(201).json(ingredient);
}

export function update(req, res) {
  // On demande au service de modifier l'ingrédient.
  const ingredient = IngredientsService.update(req.params.id, req.body);

  // On envoie l'ingrédient modifié au client.
  res.json(ingredient);
}

export function remove(req, res) {
  // On demande au service de vérifier et de supprimer l'ingrédient.
  IngredientsService.remove(req.params.id);

  // On confirme la suppression avec le statut 204.
  res.sendStatus(204);
}