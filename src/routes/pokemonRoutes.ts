import express from 'express';
import { getAllPokemon, getPokemonById } from '../controllers/pokemonController';

const router = express.Router();

router.get('/', getAllPokemon);         // GET /api/pokemon
router.get('/:id', getPokemonById);     // GET /api/pokemon/1

export default router;