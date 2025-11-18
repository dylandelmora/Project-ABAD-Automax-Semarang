import db from '../config/db.js';

export const getAllCustomers = (callback) => {
  db.query('SELECT * FROM customer', callback);
};

export const getCustomerById = (id, callback) => {
  db.query('SELECT * FROM customer WHERE idCustomer = ?', [id], callback);
};

export const createCustomer = (data, callback) => {
  db.query('INSERT INTO customer SET ?', data, callback);
};

export const updateCustomer = (id, data, callback) => {
  db.query('UPDATE customer SET ? WHERE idCustomer = ?', [data, id], callback);
};

export const deleteCustomer = (id, callback) => {
  db.query('DELETE FROM customer WHERE idCustomer = ?', [id], callback);
};
