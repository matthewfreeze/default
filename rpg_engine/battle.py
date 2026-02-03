"""
Active Time Battle (ATB) system inspired by Final Fantasy VI.
"""
import random
import time
from enum import Enum
from dataclasses import dataclass
from typing import Optional, Callable

from character import Character, Spell, Element


class BattleState(Enum):
    """Current state of the battle."""
    ONGOING = "ongoing"
    PLAYER_VICTORY = "player_victory"
    PLAYER_DEFEAT = "player_defeat"
    FLED = "fled"


class ActionType(Enum):
    """Types of battle actions."""
    ATTACK = "attack"
    MAGIC = "magic"
    ITEM = "item"
    DEFEND = "defend"
    FLEE = "flee"


@dataclass
class BattleAction:
    """Represents an action to be taken in battle."""
    action_type: ActionType
    actor: Character
    target: Optional[Character] = None
    spell: Optional[Spell] = None


@dataclass
class BattleResult:
    """Result of a battle action."""
    action: BattleAction
    damage: int = 0
    is_critical: bool = False
    is_weakness: bool = False
    message: str = ""


class ATBBattle:
    """
    Active Time Battle system.

    The ATB gauge fills based on each character's Speed stat.
    When full, that character can take an action.
    """

    def __init__(self, player: Character, enemy: Character,
                 ui_callback: Optional[Callable] = None):
        """
        Initialize a battle.

        Args:
            player: The player character
            enemy: The enemy character
            ui_callback: Optional callback for UI updates
        """
        self.player = player
        self.enemy = enemy
        self.ui_callback = ui_callback

        # Reset ATB gauges at battle start
        self.player.atb_gauge = 0.0
        self.enemy.atb_gauge = 0.0

        # Random starting ATB based on speed (surprise attacks, etc.)
        self.player.atb_gauge = random.uniform(0, self.player.speed)
        self.enemy.atb_gauge = random.uniform(0, self.enemy.speed)

        self.state = BattleState.ONGOING
        self.turn_count = 0
        self.battle_log: list[str] = []

        # Defending status (halves damage until next turn)
        self.player_defending = False
        self.enemy_defending = False

    def tick(self, delta: float = 1.0) -> list[Character]:
        """
        Advance time in the battle.
        Returns list of characters whose ATB is now ready.
        """
        ready_characters = []

        if self.player.is_alive and self.player.tick_atb(delta):
            ready_characters.append(self.player)

        if self.enemy.is_alive and self.enemy.tick_atb(delta):
            ready_characters.append(self.enemy)

        return ready_characters

    def execute_action(self, action: BattleAction) -> BattleResult:
        """Execute a battle action and return the result."""
        result = BattleResult(action=action)

        if action.action_type == ActionType.ATTACK:
            result = self._execute_attack(action)

        elif action.action_type == ActionType.MAGIC:
            result = self._execute_magic(action)

        elif action.action_type == ActionType.DEFEND:
            result = self._execute_defend(action)

        elif action.action_type == ActionType.FLEE:
            result = self._execute_flee(action)

        # Reset ATB after action
        action.actor.reset_atb()

        # Log the action
        self.battle_log.append(result.message)

        # Check battle end conditions
        self._check_battle_state()

        return result

    def _execute_attack(self, action: BattleAction) -> BattleResult:
        """Execute a physical attack."""
        attacker = action.actor
        target = action.target

        if target is None:
            # Auto-target
            target = self.enemy if attacker == self.player else self.player

        damage, is_critical = attacker.attack(target)

        # Apply defend modifier
        if (target == self.player and self.player_defending) or \
           (target == self.enemy and self.enemy_defending):
            damage = damage // 2
            target.heal(damage)  # Undo half the damage

        # Reset defending status after being hit
        if target == self.player:
            self.player_defending = False
        else:
            self.enemy_defending = False

        if is_critical:
            message = f"{attacker.name} lands a CRITICAL HIT on {target.name} for {damage} damage!"
        else:
            message = f"{attacker.name} attacks {target.name} for {damage} damage!"

        return BattleResult(
            action=action,
            damage=damage,
            is_critical=is_critical,
            message=message
        )

    def _execute_magic(self, action: BattleAction) -> BattleResult:
        """Execute a magic spell."""
        caster = action.actor
        target = action.target
        spell = action.spell

        if spell is None:
            return BattleResult(action=action, message=f"{caster.name} fumbles the spell!")

        if target is None:
            # Auto-target: heals target self, damage targets enemy
            if spell.heals:
                target = caster
            else:
                target = self.enemy if caster == self.player else self.player

        if caster.current_mp < spell.mp_cost:
            return BattleResult(
                action=action,
                message=f"{caster.name} doesn't have enough MP to cast {spell.name}!"
            )

        # Check for weakness
        is_weakness = (target.weakness is not None and
                       spell.element == target.weakness)

        damage = caster.cast_spell(spell, target)

        if spell.heals:
            message = f"{caster.name} casts {spell.name}! {target.name} recovers {damage} HP!"
        else:
            if is_weakness:
                message = f"{caster.name} casts {spell.name}! It's super effective! {target.name} takes {damage} damage!"
            else:
                message = f"{caster.name} casts {spell.name}! {target.name} takes {damage} damage!"

        return BattleResult(
            action=action,
            damage=damage,
            is_weakness=is_weakness,
            message=message
        )

    def _execute_defend(self, action: BattleAction) -> BattleResult:
        """Execute defend action (halves incoming damage)."""
        defender = action.actor

        if defender == self.player:
            self.player_defending = True
        else:
            self.enemy_defending = True

        return BattleResult(
            action=action,
            message=f"{defender.name} takes a defensive stance!"
        )

    def _execute_flee(self, action: BattleAction) -> BattleResult:
        """Attempt to flee from battle."""
        # Flee chance based on speed comparison
        flee_chance = 0.5 + (self.player.speed - self.enemy.speed) / 100.0
        flee_chance = max(0.1, min(0.9, flee_chance))

        if random.random() < flee_chance:
            self.state = BattleState.FLED
            return BattleResult(
                action=action,
                message="Got away safely!"
            )
        else:
            return BattleResult(
                action=action,
                message="Couldn't escape!"
            )

    def _check_battle_state(self):
        """Check if the battle has ended."""
        if not self.enemy.is_alive:
            self.state = BattleState.PLAYER_VICTORY
        elif not self.player.is_alive:
            self.state = BattleState.PLAYER_DEFEAT

    def get_enemy_action(self) -> BattleAction:
        """
        Simple AI for enemy actions.
        Can be extended for more complex behavior.
        """
        # Simple AI: 70% attack, 20% special, 10% defend
        roll = random.random()

        if roll < 0.1 and self.enemy.current_hp < self.enemy.max_hp * 0.3:
            # Defend when low HP
            return BattleAction(
                action_type=ActionType.DEFEND,
                actor=self.enemy
            )
        elif roll < 0.3 and self.enemy.spells:
            # Cast a spell if available
            spell = random.choice(self.enemy.spells)
            if self.enemy.current_mp >= spell.mp_cost:
                return BattleAction(
                    action_type=ActionType.MAGIC,
                    actor=self.enemy,
                    target=self.player,
                    spell=spell
                )

        # Default: attack
        return BattleAction(
            action_type=ActionType.ATTACK,
            actor=self.enemy,
            target=self.player
        )

    @property
    def is_over(self) -> bool:
        """Check if the battle has ended."""
        return self.state != BattleState.ONGOING


class BattleManager:
    """
    Manages the flow of ATB battles with real-time simulation.
    """

    def __init__(self, player: Character, enemy: Character):
        self.battle = ATBBattle(player, enemy)
        self.pending_player_action: Optional[BattleAction] = None

    def run_tick(self, delta: float = 0.5) -> tuple[list[Character], Optional[BattleResult]]:
        """
        Run a single tick of the battle.
        Returns characters that are ready and any result from enemy actions.
        """
        if self.battle.is_over:
            return [], None

        ready = self.battle.tick(delta)
        result = None

        # Auto-execute enemy actions
        for char in ready:
            if char == self.battle.enemy:
                action = self.battle.get_enemy_action()
                result = self.battle.execute_action(action)

        return ready, result

    def player_attack(self) -> Optional[BattleResult]:
        """Player chooses to attack."""
        if not self.battle.player.atb_ready:
            return None

        action = BattleAction(
            action_type=ActionType.ATTACK,
            actor=self.battle.player,
            target=self.battle.enemy
        )
        return self.battle.execute_action(action)

    def player_cast_spell(self, spell: Spell) -> Optional[BattleResult]:
        """Player chooses to cast a spell."""
        if not self.battle.player.atb_ready:
            return None

        # Determine target based on spell type
        target = self.battle.player if spell.heals else self.battle.enemy

        action = BattleAction(
            action_type=ActionType.MAGIC,
            actor=self.battle.player,
            target=target,
            spell=spell
        )
        return self.battle.execute_action(action)

    def player_defend(self) -> Optional[BattleResult]:
        """Player chooses to defend."""
        if not self.battle.player.atb_ready:
            return None

        action = BattleAction(
            action_type=ActionType.DEFEND,
            actor=self.battle.player
        )
        return self.battle.execute_action(action)

    def player_flee(self) -> Optional[BattleResult]:
        """Player attempts to flee."""
        if not self.battle.player.atb_ready:
            return None

        action = BattleAction(
            action_type=ActionType.FLEE,
            actor=self.battle.player
        )
        return self.battle.execute_action(action)
