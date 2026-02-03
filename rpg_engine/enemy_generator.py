"""
AI-powered enemy generator using Google's Gemini API.
Generates random enemies based on biome/location input.
"""
import os
import json
import random
from typing import Optional
from dataclasses import dataclass

from character import Character, Element, create_enemy, SPELL_LIBRARY


@dataclass
class GeneratedEnemy:
    """Holds data for an AI-generated enemy."""
    name: str
    description: str
    weakness: Element
    hp: int
    mp: int
    strength: int
    magic: int
    speed: int
    spells: list[str]


# Fallback enemies for when API is unavailable
FALLBACK_ENEMIES = {
    "Magitek Factory": [
        GeneratedEnemy(
            name="Magitek Armor",
            description="A hulking mechanical suit powered by drained Esper energy. "
                        "Steam hisses from its joints as it advances.",
            weakness=Element.LIGHTNING,
            hp=180, mp=50, strength=45, magic=30, speed=20,
            spells=["Fire"]
        ),
        GeneratedEnemy(
            name="Proto Armor",
            description="An experimental war machine with glowing red sensors. "
                        "Its targeting systems lock onto you with cold precision.",
            weakness=Element.WATER,
            hp=150, mp=30, strength=40, magic=25, speed=25,
            spells=[]
        ),
    ],
    "Floating Continent": [
        GeneratedEnemy(
            name="Behemoth",
            description="A massive beast with curved horns and rippling muscles. "
                        "Its roar shakes the floating earth beneath your feet.",
            weakness=Element.ICE,
            hp=250, mp=80, strength=55, magic=40, speed=30,
            spells=["Firaga"]
        ),
        GeneratedEnemy(
            name="Dragon",
            description="An ancient wyrm with scales that shimmer like starlight. "
                        "Flames lick between its fangs as it regards you.",
            weakness=Element.ICE,
            hp=300, mp=100, strength=50, magic=60, speed=35,
            spells=["Firaga", "Thundaga"]
        ),
    ],
    "Phantom Forest": [
        GeneratedEnemy(
            name="Ghost",
            description="A translucent specter that flickers in and out of existence. "
                        "Its mournful wail echoes through the dead trees.",
            weakness=Element.FIRE,
            hp=80, mp=100, strength=20, magic=50, speed=40,
            spells=["Blizzard", "Bio"]
        ),
        GeneratedEnemy(
            name="Zombie Dragon",
            description="The reanimated corpse of a once-mighty dragon. "
                        "Rotting flesh clings to exposed bones as it shambles forward.",
            weakness=Element.FIRE,
            hp=200, mp=40, strength=45, magic=30, speed=15,
            spells=["Bio"]
        ),
    ],
    "default": [
        GeneratedEnemy(
            name="Goblin",
            description="A small, green-skinned creature with pointed ears and a wicked grin. "
                        "It clutches a rusty dagger in its clawed hand.",
            weakness=Element.FIRE,
            hp=60, mp=10, strength=25, magic=10, speed=35,
            spells=[]
        ),
        GeneratedEnemy(
            name="Wolf",
            description="A gray wolf with matted fur and gleaming yellow eyes. "
                        "It growls low, preparing to pounce.",
            weakness=Element.FIRE,
            hp=50, mp=0, strength=30, magic=5, speed=40,
            spells=[]
        ),
    ]
}


def generate_enemy_with_gemini(biome: str, api_key: Optional[str] = None) -> Optional[GeneratedEnemy]:
    """
    Generate a random enemy using Google's Gemini API.

    Args:
        biome: The environment/location for the enemy (e.g., "Magitek Factory")
        api_key: Gemini API key (or set GEMINI_API_KEY env variable)

    Returns:
        GeneratedEnemy or None if generation fails
    """
    api_key = api_key or os.getenv("GEMINI_API_KEY")

    if not api_key:
        return None

    try:
        import google.generativeai as genai

        genai.configure(api_key=api_key)
        model = genai.GenerativeModel("gemini-1.5-flash")

        prompt = f"""You are creating an enemy for a Final Fantasy VI-style RPG.
Generate a unique enemy that would appear in the "{biome}" area.

Respond with ONLY valid JSON (no markdown, no explanation) in this exact format:
{{
    "name": "Enemy Name",
    "description": "A 2-3 sentence vivid description of the enemy's appearance and demeanor.",
    "weakness": "one of: fire, ice, lightning, poison, holy, dark, water, wind, earth",
    "hp": number between 50-300,
    "mp": number between 0-100,
    "strength": number between 20-60,
    "magic": number between 10-60,
    "speed": number between 15-45,
    "spells": ["list", "of", "spells"] or empty array
}}

Available spells: Fire, Fira, Firaga, Blizzard, Blizzara, Blizzaga, Thunder, Thundara, Thundaga, Bio, Holy, Flare

Make the enemy thematically appropriate for {biome}. Be creative with the name and description."""

        response = model.generate_content(prompt)
        response_text = response.text.strip()

        # Clean up response (remove markdown code blocks if present)
        if response_text.startswith("```"):
            lines = response_text.split("\n")
            response_text = "\n".join(lines[1:-1])

        data = json.loads(response_text)

        # Map weakness string to Element enum
        weakness_map = {
            "fire": Element.FIRE,
            "ice": Element.ICE,
            "lightning": Element.LIGHTNING,
            "poison": Element.POISON,
            "holy": Element.HOLY,
            "dark": Element.DARK,
            "water": Element.WATER,
            "wind": Element.WIND,
            "earth": Element.EARTH,
        }

        weakness = weakness_map.get(data.get("weakness", "").lower(), Element.NONE)

        # Validate spells
        valid_spells = [s for s in data.get("spells", []) if s in SPELL_LIBRARY]

        return GeneratedEnemy(
            name=data["name"],
            description=data["description"],
            weakness=weakness,
            hp=max(50, min(300, int(data.get("hp", 100)))),
            mp=max(0, min(100, int(data.get("mp", 30)))),
            strength=max(20, min(60, int(data.get("strength", 35)))),
            magic=max(10, min(60, int(data.get("magic", 30)))),
            speed=max(15, min(45, int(data.get("speed", 25)))),
            spells=valid_spells
        )

    except ImportError:
        print("google-generativeai not installed. Using fallback enemies.")
        return None
    except json.JSONDecodeError as e:
        print(f"Failed to parse Gemini response: {e}")
        return None
    except Exception as e:
        print(f"Gemini API error: {e}")
        return None


def get_fallback_enemy(biome: str) -> GeneratedEnemy:
    """Get a random fallback enemy for the given biome."""
    enemies = FALLBACK_ENEMIES.get(biome, FALLBACK_ENEMIES["default"])
    return random.choice(enemies)


def generate_enemy(biome: str, use_ai: bool = True) -> Character:
    """
    Generate an enemy for the given biome.

    Args:
        biome: The environment/location
        use_ai: Whether to attempt AI generation (falls back if unavailable)

    Returns:
        A Character instance representing the enemy
    """
    enemy_data: Optional[GeneratedEnemy] = None

    if use_ai:
        enemy_data = generate_enemy_with_gemini(biome)

    if enemy_data is None:
        enemy_data = get_fallback_enemy(biome)

    # Create the character
    enemy = create_enemy(
        name=enemy_data.name,
        hp=enemy_data.hp,
        mp=enemy_data.mp,
        strength=enemy_data.strength,
        magic=enemy_data.magic,
        speed=enemy_data.speed,
        weakness=enemy_data.weakness,
        description=enemy_data.description
    )

    # Add spells
    for spell_name in enemy_data.spells:
        enemy.learn_spell(spell_name)

    return enemy


# Available biomes for the game
BIOMES = [
    "Magitek Factory",
    "Floating Continent",
    "Phantom Forest",
    "Narshe Mines",
    "Vector Streets",
    "Kefka's Tower",
    "Veldt Plains",
    "Zozo Slums",
    "Ancient Castle",
    "Phoenix Cave",
]
