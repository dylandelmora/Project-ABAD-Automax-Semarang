import express from 'express';
import {
  getCustomers,
  getCustomer,
  addCustomer,
  updateCustomer,
  deleteCustomer,
  addMobil,
  getMobilByCustomer,
  updateCustomerProfil,
  changePassword,
  deleteMobil
} from '../controllers/customerController.js';


const router = express.Router();

router.post('/add-mobil', addMobil);
router.put('/change-password', changePassword);
router.delete('/mobil/:platMobil', deleteMobil);

router.get('/mobil/:idCustomer', getMobilByCustomer); 
router.put('/update-profil/:idCustomer', updateCustomerProfil); 


router.get('/', getCustomers);
router.post('/', addCustomer);

router.get('/:id', getCustomer); 
router.put('/:id', updateCustomer);
router.delete('/:id', deleteCustomer);

export default router;
