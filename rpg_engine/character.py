"""
Character and Spell system for the FF6-inspired RPG engine.
"""
from dataclasses import dataclass, field
from typing import Optional
from enum import Enum


class Element(Enum):
    """Elemental types for spells and weaknesses."""
    FIRE = "fire"
    ICE = "ice"
    LIGHTNING = "lightning"
    POISON = "poison"
    HOLY = "holy"
    DARK = "dark"
    WATER = "water"
    WIND = "wind"
    EARTH = "earth"
    NONE = "none"


@dataclass
class Spell:
    """Represents a magic spell."""
    name: str
    mp_cost: int
    base_power: int
    element: Element = Element.NONE
    heals: bool = False
    description: str = ""

    def calculate_damage(self, caster_magic: int, target_magic_defense: int = 0) -> int:
        """Calculate spell damage based on caster's magic stat."""
        base = self.base_power + (caster_magic * 2)
        reduction = target_magic_defense * 0.5
        return max(1, int(base - reduction))


# Predefined spell library (FF6-inspired)
SPELL_LIBRARY = {
    # Attack spells
    "Fire": Spell("Fire", mp_cost=4, base_power=21, element=Element.FIRE,
                  description="Deals fire damage to one enemy."),
    "Fira": Spell("Fira", mp_cost=20, base_power=60, element=Element.FIRE,
                  description="Deals moderate fire damage."),
    "Firaga": Spell("Firaga", mp_cost=51, base_power=121, element=Element.FIRE,
                    description="Deals heavy fire damage."),

    "Blizzard": Spell("Blizzard", mp_cost=5, base_power=22, element=Element.ICE,
                      description="Deals ice damage to one enemy."),
    "Blizzara": Spell("Blizzara", mp_cost=21, base_power=62, element=Element.ICE,
                      description="Deals moderate ice damage."),
    "Blizzaga": Spell("Blizzaga", mp_cost=52, base_power=122, element=Element.ICE,
                      description="Deals heavy ice damage."),

    "Thunder": Spell("Thunder", mp_cost=6, base_power=23, element=Element.LIGHTNING,
                     description="Deals lightning damage to one enemy."),
    "Thundara": Spell("Thundara", mp_cost=22, base_power=63, element=Element.LIGHTNING,
                      description="Deals moderate lightning damage."),
    "Thundaga": Spell("Thundaga", mp_cost=53, base_power=123, element=Element.LIGHTNING,
                      description="Deals heavy lightning damage."),

    "Bio": Spell("Bio", mp_cost=26, base_power=53, element=Element.POISON,
                 description="Deals poison damage."),
    "Holy": Spell("Holy", mp_cost=40, base_power=108, element=Element.HOLY,
                  description="Deals holy damage."),
    "Flare": Spell("Flare", mp_cost=45, base_power=120, element=Element.NONE,
                   description="Deals non-elemental damage."),

    # Healing spells
    "Cure": Spell("Cure", mp_cost=5, base_power=30, heals=True,
                  description="Restores a small amount of HP."),
    "Cura": Spell("Cura", mp_cost=25, base_power=75, heals=True,
                  description="Restores a moderate amount of HP."),
    "Curaga": Spell("Curaga", mp_cost=40, base_power=150, heals=True,
                    description="Restores a large amount of HP."),
}


@dataclass
class Character:
    """
    Represents a character in the RPG with FF6-style stats.
    """
    name: str
    max_hp: int
    max_mp: int
    strength: int
    magic: int
    speed: int
    defense: int = 50
    magic_defense: int = 50
    level: int = 1

    # Current stats (can change during battle)
    current_hp: int = field(init=False)
    current_mp: int = field(init=False)

    # ATB gauge (0-100, action ready at 100)
    atb_gauge: float = field(default=0.0, init=False)

    # Learned spells
    spells: list[Spell] = field(default_factory=list)

    # Elemental weakness (takes 2x damage from this element)
    weakness: Optional[Element] = None

    # Is this an enemy?
    is_enemy: bool = False

    # Enemy description (for AI-generated enemies)
    description: str = ""

    def __post_init__(self):
        self.current_hp = self.max_hp
        self.current_mp = self.max_mp

    @property
    def is_alive(self) -> bool:
        """Check if character is still alive."""
        return self.current_hp > 0

    @property
    def atb_ready(self) -> bool:
        """Check if ATB gauge is full and ready for action."""
        return self.atb_gauge >= 100.0

    def tick_atb(self, delta: float = 1.0) -> bool:
        """
        Advance ATB gauge based on speed stat.
        Returns True if gauge just became ready.
        """
        if not self.is_alive or self.atb_ready:
            return False

        # Speed determines how fast ATB fills
        # Higher speed = faster fill rate
        atb_increment = (self.speed / 10.0) * delta
        was_ready = self.atb_ready
        self.atb_gauge = min(100.0, self.atb_gauge + atb_increment)

        return self.atb_ready and not was_ready

    def reset_atb(self):
        """Reset ATB gauge after taking an action."""
        self.atb_gauge = 0.0

    def attack(self, target: "Character") -> tuple[int, bool]:
        """
        Perform a physical attack on target.
        Returns (damage_dealt, is_critical).
        """
        import random

        # Base damage formula (simplified FF6 style)
        base_damage = self.strength * 2 + self.level

        # Defense reduction
        damage_reduction = target.defense * 0.5

        # Random variance (90-110%)
        variance = random.uniform(0.9, 1.1)

        # Critical hit chance (speed influences this)
        is_critical = random.random() < (self.speed / 256.0)
        if is_critical:
            variance *= 2.0

        final_damage = max(1, int((base_damage - damage_reduction) * variance))
        target.take_damage(final_damage)

        return final_damage, is_critical

    def cast_spell(self, spell: Spell, target: "Character") -> int:
        """
        Cast a spell on target.
        Returns damage dealt (or HP healed if healing spell).
        """
        if self.current_mp < spell.mp_cost:
            return 0  # Not enough MP

        self.current_mp -= spell.mp_cost

        if spell.heals:
            heal_amount = spell.calculate_damage(self.magic)
            target.heal(heal_amount)
            return heal_amount
        else:
            damage = spell.calculate_damage(self.magic, target.magic_defense)

            # Check for elemental weakness
            if target.weakness and spell.element == target.weakness:
                damage = int(damage * 2)

            target.take_damage(damage)
            return damage

    def take_damage(self, amount: int):
        """Receive damage."""
        self.current_hp = max(0, self.current_hp - amount)

    def heal(self, amount: int):
        """Restore HP."""
        self.current_hp = min(self.max_hp, self.current_hp + amount)

    def restore_mp(self, amount: int):
        """Restore MP."""
        self.current_mp = min(self.max_mp, self.current_mp + amount)

    def learn_spell(self, spell_name: str) -> bool:
        """Learn a spell from the library."""
        if spell_name in SPELL_LIBRARY:
            spell = SPELL_LIBRARY[spell_name]
            if spell not in self.spells:
                self.spells.append(spell)
                return True
        return False

    def get_spell_by_name(self, name: str) -> Optional[Spell]:
        """Get a learned spell by name."""
        for spell in self.spells:
            if spell.name.lower() == name.lower():
                return spell
        return None


def create_player_character(name: str = "Terra") -> Character:
    """Create a default player character (balanced stats like Terra)."""
    player = Character(
        name=name,
        max_hp=120,
        max_mp=80,
        strength=31,
        magic=39,
        speed=33,
        defense=42,
        magic_defense=33,
        level=5
    )
    # Learn starting spells
    player.learn_spell("Fire")
    player.learn_spell("Cure")
    player.learn_spell("Thunder")
    return player


def create_enemy(name: str, hp: int, mp: int, strength: int, magic: int,
                 speed: int, weakness: Optional[Element] = None,
                 description: str = "") -> Character:
    """Factory function to create enemy characters."""
    enemy = Character(
        name=name,
        max_hp=hp,
        max_mp=mp,
        strength=strength,
        magic=magic,
        speed=speed,
        defense=30,
        magic_defense=25,
        level=1,
        weakness=weakness,
        is_enemy=True,
        description=description
    )
    return enemy
