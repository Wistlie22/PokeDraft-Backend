import { Request, Response } from 'express';
import Pokemon from '../models/Pokemon';

const generationMap: Record<string, string> = {
  '1': 'generation-i',
  '2': 'generation-ii',
  '3': 'generation-iii',
  '4': 'generation-iv',
  '5': 'generation-v',
  '6': 'generation-vi',
  '7': 'generation-vii',
  '8': 'generation-viii',
  '9': 'generation-ix',
};

function splitQueryValue(value: unknown) {
  return String(value)
    .split(',')
    .map(item => item.trim())
    .filter(Boolean);
}

function normalizeGenerationForDb(value: string) {
  const lower = value.toLowerCase();
  return generationMap[lower] || lower;
}

export const getAllPokemon = async (req: Request, res: Response) => {
  try {
    const { type, generation, limit, name } = req.query;
    const query: any = {};

    if (type && type !== 'All') {
      const normalizedTypes = splitQueryValue(type).map(item => item.toLowerCase());
      if (normalizedTypes.length === 1) {
        query.types = {
          $elemMatch: {
            $regex: new RegExp(`^${normalizedTypes[0]}$`, 'i')
          }
        };
      } else if (normalizedTypes.length > 1) {
        query.types = {
          $in: normalizedTypes.map(item => new RegExp(`^${item}$`, 'i'))
        };
      }
    }

    if (generation && generation !== 'All') {
      const generations = splitQueryValue(generation);
      const generationMatches = generations.flatMap(item => {
        const dbGeneration = normalizeGenerationForDb(item);
        return [item, dbGeneration, Number(item)].filter(value => value || value === 0);
      });

      query.generation = { $in: generationMatches };
    }

    if (name) {
      const search = String(name).trim();
      const idSearch = Number(search);

      if (Number.isInteger(idSearch)) {
        query.$or = [
          ...(query.$or || []),
          { id: idSearch },
          { name: { $regex: new RegExp(search, 'i') } }
        ];
      } else {
        query.name = { $regex: new RegExp(search, 'i') };
      }
    }

    const size = limit ? Number(limit) : 200;
    const pokemon = await Pokemon.aggregate([
      { $match: query },
      { $sample: { size } }
    ]);

    console.log(`[POKEMON] GET all returned ${pokemon.length} Pokemon`);
    res.json(pokemon);
  } catch (err) {
    console.error('[POKEMON] GET all failed:', err);
    res.status(500).json({ error: 'Failed to fetch Pokemon' });
  }
};

export const getPokemonById = async (req: Request, res: Response) => {
  try {
    const pokemon = await Pokemon.findOne({ id: parseInt(req.params.id) });

    if (!pokemon) {
      console.warn(`[POKEMON] GET id=${req.params.id} not found`);
      return res.status(404).json({ error: 'Pokemon not found' });
    }

    console.log(`[POKEMON] GET id=${req.params.id} returned ${pokemon.name}`);
    res.json(pokemon);
  } catch (err) {
    console.error(`[POKEMON] GET id=${req.params.id} failed:`, err);
    res.status(500).json({ error: 'Error retrieving Pokemon' });
  }
};
