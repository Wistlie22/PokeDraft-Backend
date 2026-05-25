import requests
from pymongo import MongoClient
import time

# Connect to MongoDB
client = MongoClient("mongodb://localhost:27017")
db = client["DraftPokemonTest"]
collection = db["pokemon"]
collection.delete_many({})  # Optional: clear existing data

# Recursive function to find evolution stage and fully evolved status
def find_evolution_stage(chain, target_name, stage=1):
    if chain["species"]["name"] == target_name:
        return stage, not chain["evolves_to"]
    for evo in chain["evolves_to"]:
        result = find_evolution_stage(evo, target_name, stage + 1)
        if result:
            return result
    return None

# Get all Pokémon entries
response = requests.get("https://pokeapi.co/api/v2/pokemon?limit=100000")
pokemon_list = response.json()["results"]

for entry in pokemon_list:
    try:
        poke_data = requests.get(entry["url"]).json()
        poke_id = poke_data["id"]
        poke_name = poke_data["name"]

        # Extract stats
        stats = {s["stat"]["name"]: s["base_stat"] for s in poke_data["stats"]}

        # Extract types
        types = [t["type"]["name"] for t in poke_data["types"]]

        # Extract sprite
        sprite_url = poke_data["sprites"]["front_default"]

        # Get form data
        form_data = requests.get(f"https://pokeapi.co/api/v2/pokemon-form/{poke_id}").json()
        form_name = form_data.get("form_name", "default")
        is_mega = form_data.get("is_mega", False)
        is_gigantamax = form_data.get("is_gigantamax", False)

        # Get species data
        species_data = requests.get(f"https://pokeapi.co/api/v2/pokemon-species/{poke_id}").json()


        is_default = False
        for variety in species_data["varieties"]:
            if variety["pokemon"]["name"] == poke_name:
                is_default = variety["is_default"]
                break

        is_alternate_form = not is_default

        generation = species_data["generation"]["name"]
        color = species_data["color"]["name"]
        shape = species_data["shape"]["name"]
        gender_rate = species_data.get("gender_rate")
        capture_rate = species_data.get("capture_rate")
        base_happiness = species_data.get("base_happiness")
        is_baby = species_data.get("is_baby")
        is_legendary = species_data.get("is_legendary")
        is_mythical = species_data.get("is_mythical")
        hatch_counter = species_data.get("hatch_counter")
        has_gender_differences = species_data.get("has_gender_differences")
        forms_switchable = species_data.get("forms_switchable")

        # Get evolution chain data
        evo_chain_url = species_data["evolution_chain"]["url"]
        evo_chain_data = requests.get(evo_chain_url).json()
        evo_result = find_evolution_stage(evo_chain_data["chain"], poke_name)
        if evo_result:
            evolution_stage, is_fully_evolved = evo_result
        else:
            evolution_stage, is_fully_evolved = None, None

        # Build document
        document = {
            "id": poke_id,
            "name": poke_name,
            "form_name": form_name,
            "is_mega": is_mega,
            "is_gigantamax": is_gigantamax,
            "generation": generation,
            "color": color,
            "shape": shape,
            "stats": stats,
            "types": types,
            "sprite_url": sprite_url,
            "gender_rate": gender_rate,
            "capture_rate": capture_rate,
            "base_happiness": base_happiness,
            "is_baby": is_baby,
            "is_legendary": is_legendary,
            "is_mythical": is_mythical,
            "hatch_counter": hatch_counter,
            "has_gender_differences": has_gender_differences,
            "forms_switchable": forms_switchable,
            "evolution_stage": evolution_stage,
            "is_fully_evolved": is_fully_evolved,
            "is_default": is_default,
            "is_alternate_form": is_alternate_form
        }

        collection.insert_one(document)
        print(f"Inserted {poke_name} ({form_name})")

        time.sleep(0.2)  # Be kind to PokéAPI

    except Exception as e:
        print(f"Error with {entry['name']}: {e}")

# Only ones i have to check is paradox, psuedo legendary