import { db } from '../config/database.js';

export function findAll() {
  return db.prepare('SELECT * FROM pizzas ORDER BY id').all();
}

export function findById(id) {
  return db.prepare('SELECT * FROM pizzas WHERE id = ?').get(id);
}

export function create({ name, description, price, imageUrl }) {
  const result = db.prepare(`
    INSERT INTO pizzas (name, description, price, imageUrl) VALUES (?, ?, ?, ?)
  `).run(name, description, price, imageUrl);
  return findById(Number(result.lastInsertRowid));
}

export function update(id, { name, description, price, imageUrl }) {
  db.prepare(`UPDATE pizzas SET name = ?, description = ?, price = ?, imageUrl = ? WHERE id = ?`)
    .run(name, description, price, imageUrl, id);
  return findById(id);
}

export function remove(id) {
  return db.prepare('DELETE FROM pizzas WHERE id = ?').run(id).changes > 0;
}

export function findByName(name) {
  return db.prepare(
      //- SELECT * : récupère toutes les colonnes de la pizza.
      // - FROM pizzas : cherche dans la table des pizzas.
      // - WHERE name = ? : compare le nom avec la valeur fournie.
      // - COLLATE NOCASE : effectue la comparaison sans tenir compte des majuscules et minuscules.
      // Et .get(name) transmet le nom recherché à la requête.
      'SELECT * FROM pizzas WHERE name = ? COLLATE NOCASE'
  ).get(name);
}
