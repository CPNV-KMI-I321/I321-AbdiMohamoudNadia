import * as PizzasService from '../services/pizzasService.js';

export function list(req, res) {
  res.json(PizzasService.list());
}

export function get(req, res) {
  // Récupère la pizza demandée depuis le service.
  const pizza = PizzasService.get(req.params.id);

  // Envoie la pizza au client sous forme de réponse JSON.
  res.json(pizza);
}

export function create(req, res) {
  // Demande au service de créer la pizza et sa composition.
  const pizza = PizzasService.create(req.body);

  // Envoie la pizza créée au client avec le statut 201.
  res.location(`/api/pizzas/${pizza.id}`).status(201).json(pizza);
}

export function update(req, res) {
  // Demande au service de modifier la pizza et sa composition.
  const pizza = PizzasService.update(req.params.id, req.body);

  // Envoie la pizza modifiée au client.
  res.json(pizza);
}
export function remove(req, res) {
  // Demande au service de supprimer la pizza.
  PizzasService.remove(req.params.id);

  // Confirme la suppression avec le statut 204.
  res.sendStatus(204);
}