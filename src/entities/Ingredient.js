import {db} from "../config/database.js";

export function findAll() {
  return db.prepare('SELECT * FROM ingredients ORDER BY id').all();
}

export function findById(id) {
  const row = db.prepare(
      'SELECT * from ingredients WHERE id = ?').get(id);
  return row;
}

export function create(data) {

  // Insère l'ingrédient dans SQLite
  const result = db.prepare(
      'INSERT into ingredients (name, price) VALUES (?, ?)').run(data.name,data.price);
  // Récupère l'identifiant attribué par SQLite
  const id = result.lastInsertRowid;
  // Recherche et retourne l'ingrédient qui vient d'être créé
  return findById(id);
}

export function update(id, data) {

  const rows = db.prepare(
      'UPDATE ingredients SET name = ?, price = ? WHERE id = ?'). run(data.name,data.price,id);
  return rows;
}

export function remove(id) {
  const rows = db.prepare(
      'DELETE from ingredients WHERE id = ?').run(id);
  return rows;
}
