import { db } from '../config/database.js';

// Récupère les identifiants des ingrédients d'une pizza.
export function ingredientIds(pizzaId) {
  //Donne-moi les identifiants des ingrédients associés à cette pizza.
  const rows = db.prepare('SELECT ingredient_id from pizza_ingredients WHERE pizza_id = ? ORDER BY ingredient_id').all(pizzaId);
  // On retourne uniquement les identifiants, sous forme de tableau.
  // map(): parcourt le tableau et transforme chaque élément. Par exemple:[
  //   { ingredient_id: 1 },
  //   { ingredient_id: 2 }
  // ] devient [1, 2].
  return rows.map(row => row.ingredient_id);
}

// Remplace tous les ingrédients associés à une pizza.
//ids est un tableau qui contient tous les IDs des ingrédients associés à une pizza (ou ceux qu'on veut lui associer).
export function replace(pizzaId, ids) {
  // On supprime les anciennes association->Supprime toutes les associations d'ingrédients appartenant à cette pizza.
  db.prepare('DELETE from pizza_ingredients where pizza_id = ?').run(pizzaId);
  // On prépare une requête pour ajouter une association.
  const insert= db.prepare('INSERT INTO pizza_ingredients(pizza_id, ingredient_id) VALUES (?, ?)');
  // On ajoute chaque nouvel ingrédient.-->C'est une boucle for...of.
  // Elle parcourt chaque identifiant dans le tableau ids
  //La boucle for...of parcourt le tableau ids et, pour chaque identifiant d'ingrédient qu'elle trouve, elle crée une association entre cet ingrédient et la pizza concernée dans la table pizza_ingredients.
    for (const ingredientId of ids) {
        //insert.run(pizzaId, ingredientId) exécute la requête SQL INSERT pour ajouter une nouvelle association entre une pizza et un ingrédient dans la table pizza_i
          insert.run(pizzaId, ingredientId);
  }
  //récupére les identifiants des ingredients après la modification.
  return ingredientIds(pizzaId);
}

// Vérifie si un ingrédient est utilisé par au moins une pizza.
//La fonction isUsed() vérifie si un ingrédient est associé à au moins une pizza dans la table pizza_ingredients et retourne true ou false selon le résultat.
export function isUsed(ingredientId) {
 const row = db.prepare(
     //SELECT 1 : demande simplement à SQLite de signaler qu'une ligne existe.
     // FROM pizza_ingredients : recherche dans notre table de liaison.
     // WHERE ingredient_id = ? : recherche les associations correspondant à l'ingrédient demandé.
     // LIMIT 1 : arrête la recherche dès qu'une association est trouvée.
     //.get(ingredientId): récupère une seule ligne correspondant à la recherche
     'SELECT 1 from pizza_ingredients where ingredient_id = ? LIMIT 1').get(ingredientId);
  //Deux possibilités :
  // - Si l'ingrédient est utilisé, row contient un objet.
  // - Si l'ingrédient n'est pas utilisé, row vaut undefined.


  // Cette ligne retourne un booléen :
  // - true si une association existe.
  // - false si aucune association n'existe
 return row !== undefined;
}
