import express from 'express';
import { listHospitals, listHospitalCities, getHospitalDetails } from '../controllers/hospitalController.js';
const hospitalRouter = express.Router();
hospitalRouter.get('/list', listHospitals);
hospitalRouter.get('/cities', listHospitalCities);
hospitalRouter.get('/:id', getHospitalDetails);
export default hospitalRouter;
