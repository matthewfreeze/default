#!/usr/bin/env python3
"""
Final Fantasy VI-inspired RPG Engine
Active Time Battle System with AI-generated enemies

Run with: python main.py
"""
import os
import sys
import time
from typing import Optional

from character import Character, create_player_character, Spell
from battle import ATBBattle, BattleManager, BattleState
from enemy_generator import generate_enemy, BIOMES
import ui


class GameEngine:
    """Main game engine that manages the game loop."""

    def __init__(self):
        self.player: Optional[Character] = None
        self.running = True
        self.use_ai = True  # Whether to use Gemini AI for enemy generation

    def start(self):
        """Start the game."""
        ui.clear_screen()
        ui.print_title()

        # Check for API key
        if not os.getenv("GEMINI_API_KEY"):
            ui.console.print("\n[yellow]Note: GEMINI_API_KEY not set. Using fallback enemies.[/yellow]")
            ui.console.print("[dim]Set GEMINI_API_KEY environment variable for AI-generated enemies.[/dim]")
            self.use_ai = False

        ui.console.print()
        ui.print_separator()

        # Get player name
        ui.console.print("\n[bold bright_cyan]Enter your character's name:[/bold bright_cyan]")
        player_name = ui.get_input().strip()
        if not player_name:
            player_name = "Terra"

        self.player = create_player_character(player_name)

        ui.console.print(f"\n[green]Welcome, {self.player.name}![/green]")
        ui.console.print(f"[dim]HP: {self.player.max_hp} | MP: {self.player.max_mp} | "
                        f"STR: {self.player.strength} | MAG: {self.player.magic} | SPD: {self.player.speed}[/dim]")

        # Show learned spells
        if self.player.spells:
            ui.console.print(f"[cyan]Known spells: {', '.join(s.name for s in self.player.spells)}[/cyan]")

        self.main_menu()

    def main_menu(self):
        """Display the main menu."""
        while self.running:
            ui.console.print()
            ui.print_separator()
            ui.console.print("\n[bold bright_yellow]═══ MAIN MENU ═══[/bold bright_yellow]")
            ui.console.print("[1] Battle (Select Biome)")
            ui.console.print("[2] Quick Battle (Random)")
            ui.console.print("[3] View Character Stats")
            ui.console.print("[4] Heal to Full")
            ui.console.print("[5] Quit")

            choice = ui.get_input()

            if choice == "1":
                self.select_biome_and_battle()
            elif choice == "2":
                self.quick_battle()
            elif choice == "3":
                self.view_stats()
            elif choice == "4":
                self.heal_player()
            elif choice == "5":
                self.running = False
                ui.console.print("\n[dim]Thanks for playing![/dim]")
            else:
                ui.console.print("[red]Invalid choice.[/red]")

    def select_biome_and_battle(self):
        """Let player select a biome and start a battle."""
        ui.print_biome_selection(BIOMES)

        ui.console.print("\n[dim]Enter biome number (or type a custom biome name):[/dim]")
        choice = ui.get_input()

        try:
            biome_index = int(choice) - 1
            if 0 <= biome_index < len(BIOMES):
                biome = BIOMES[biome_index]
            else:
                ui.console.print("[red]Invalid selection.[/red]")
                return
        except ValueError:
            # Custom biome name
            biome = choice.strip() if choice.strip() else "Unknown Land"

        self.start_battle(biome)

    def quick_battle(self):
        """Start a battle in a random biome."""
        import random
        biome = random.choice(BIOMES)
        self.start_battle(biome)

    def start_battle(self, biome: str):
        """Start a battle in the specified biome."""
        ui.clear_screen()
        ui.console.print(f"\n[bold yellow]Entering {biome}...[/bold yellow]")

        if self.use_ai:
            ui.console.print("[dim]Generating enemy with AI...[/dim]")

        # Generate enemy
        enemy = generate_enemy(biome, use_ai=self.use_ai)

        ui.console.print()
        ui.print_separator()

        # Run the battle
        self.run_battle(enemy)

    def run_battle(self, enemy: Character):
        """Run the ATB battle loop."""
        manager = BattleManager(self.player, enemy)
        battle = manager.battle

        # Initial display
        ui.print_battle_status(self.player, enemy)
        ui.print_stats_comparison(self.player, enemy)
        ui.print_separator()

        while not battle.is_over:
            # Tick the ATB
            ready_chars, enemy_result = manager.run_tick(delta=2.0)

            # Display enemy action if any
            if enemy_result:
                ui.print_separator()
                msg_type = "damage" if "damage" in enemy_result.message.lower() else "normal"
                ui.print_battle_message(enemy_result.message, msg_type)
                time.sleep(0.5)
                ui.print_battle_status(self.player, enemy)

                if battle.is_over:
                    break

            # Check if player is ready
            if self.player in ready_chars or self.player.atb_ready:
                ui.print_separator()
                ui.print_battle_status(self.player, enemy)
                ui.print_battle_menu(self.player)

                action_taken = False
                while not action_taken and not battle.is_over:
                    choice = ui.get_input()

                    if choice == "1":
                        # Attack
                        result = manager.player_attack()
                        if result:
                            msg_type = "critical" if result.is_critical else "damage"
                            ui.print_battle_message(result.message, msg_type)
                            action_taken = True

                    elif choice == "2":
                        # Magic
                        ui.print_spell_menu(self.player.spells)
                        spell_choice = ui.get_input()

                        if spell_choice == "0":
                            ui.print_battle_menu(self.player)
                            continue

                        try:
                            spell_index = int(spell_choice) - 1
                            if 0 <= spell_index < len(self.player.spells):
                                spell = self.player.spells[spell_index]
                                result = manager.player_cast_spell(spell)
                                if result:
                                    msg_type = "heal" if spell.heals else ("weakness" if result.is_weakness else "damage")
                                    ui.print_battle_message(result.message, msg_type)
                                    action_taken = True
                                else:
                                    ui.console.print("[red]Not enough MP![/red]")
                            else:
                                ui.console.print("[red]Invalid spell.[/red]")
                        except ValueError:
                            ui.console.print("[red]Invalid choice.[/red]")

                    elif choice == "3":
                        # Defend
                        result = manager.player_defend()
                        if result:
                            ui.print_battle_message(result.message, "info")
                            action_taken = True

                    elif choice == "4":
                        # Flee
                        result = manager.player_flee()
                        if result:
                            if battle.state == BattleState.FLED:
                                ui.print_fled()
                            else:
                                ui.print_battle_message(result.message, "info")
                            action_taken = True

                    else:
                        ui.console.print("[red]Invalid choice. Use 1-4.[/red]")

                time.sleep(0.3)

            else:
                # ATB not ready, show brief wait
                time.sleep(0.1)

        # Battle ended
        ui.print_separator()
        if battle.state == BattleState.PLAYER_VICTORY:
            ui.print_victory(self.player, enemy)
        elif battle.state == BattleState.PLAYER_DEFEAT:
            ui.print_defeat()
            # Revive player for continued play
            self.player.current_hp = self.player.max_hp // 2
            self.player.current_mp = self.player.max_mp // 2
            ui.console.print("\n[yellow]You've been revived with half HP/MP...[/yellow]")

        ui.console.print("\n[dim]Press Enter to continue...[/dim]")
        input()

    def view_stats(self):
        """Display player stats."""
        ui.console.print()
        ui.print_character_status(self.player, is_player=True)

        if self.player.spells:
            ui.console.print("\n[bold cyan]Known Spells:[/bold cyan]")
            for spell in self.player.spells:
                element_str = f"[{spell.element.value}]" if spell.element.value != "none" else ""
                heal_str = "[HEAL]" if spell.heals else ""
                ui.console.print(f"  - {spell.name} (MP: {spell.mp_cost}) {element_str} {heal_str}")
                ui.console.print(f"    [dim]{spell.description}[/dim]")

    def heal_player(self):
        """Fully restore player HP and MP."""
        self.player.current_hp = self.player.max_hp
        self.player.current_mp = self.player.max_mp
        ui.console.print("\n[green]HP and MP fully restored![/green]")


def main():
    """Entry point."""
    try:
        engine = GameEngine()
        engine.start()
    except KeyboardInterrupt:
        ui.console.print("\n\n[dim]Game interrupted. Goodbye![/dim]")
        sys.exit(0)


if __name__ == "__main__":
    main()
