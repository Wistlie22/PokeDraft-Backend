import mongoose, { Schema, Document } from 'mongoose';

interface Stats {
  hp: number;
  attack: number;
  defense: number;
  special_attack: number;
  special_defense: number;
  speed: number;
}

export interface IPokemon extends Document {
  id: number;
  name: string;
  form_name: string;
  is_mega: boolean;
  is_gigantamax: boolean;
  generation: string;
  color: string;
  shape: string;
  stats: Stats;
  types: string[];
  sprite_url: string;
  gender_rate: number;
  capture_rate: number;
  base_happiness: number;
  is_baby: boolean;
  is_legendary: boolean;
  is_mythical: boolean;
  hatch_counter: number;
  has_gender_differences: boolean;
  forms_switchable: boolean;
  evolution_stage: number;
  is_fully_evolved: boolean;
  is_default: boolean;
  is_alternate_form: boolean;
}

const StatsSchema = new Schema({
  hp: Number,
  attack: Number,
  defense: Number,
  special_attack: Number,
  special_defense: Number,
  speed: Number
}, { _id: false });

const PokemonSchema = new Schema({
  id: { type: Number, required: true, unique: true },
  name: { type: String, required: true },
  form_name: String,
  is_mega: Boolean,
  is_gigantamax: Boolean,
  generation: String,
  color: String,
  shape: String,
  stats: StatsSchema,
  types: [String],
  sprite_url: String,
  gender_rate: Number,
  capture_rate: Number,
  base_happiness: Number,
  is_baby: Boolean,
  is_legendary: Boolean,
  is_mythical: Boolean,
  hatch_counter: Number,
  has_gender_differences: Boolean,
  forms_switchable: Boolean,
  evolution_stage: Number,
  is_fully_evolved: Boolean,
  is_default: Boolean,
  is_alternate_form: Boolean
});

export default mongoose.model<IPokemon>('Pokemon', PokemonSchema, 'pokemon');