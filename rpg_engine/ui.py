"""
Rich-based UI components for the FF6-inspired RPG engine.
Creates a colorful, retro terminal interface.
"""
from rich.console import Console
from rich.panel import Panel
from rich.table import Table
from rich.progress import Progress, BarColumn, TextColumn
from rich.text import Text
from rich.layout import Layout
from rich.live import Live
from rich.align import Align
from rich.box import DOUBLE, ROUNDED, HEAVY
from rich.style import Style
from rich import box

from character import Character, Spell, Element


# Initialize console
console = Console()

# FF6-inspired color scheme
COLORS = {
    "hp": "green",
    "hp_low": "red",
    "mp": "cyan",
    "damage": "red",
    "heal": "green",
    "critical": "yellow",
    "weakness": "magenta",
    "player": "bright_cyan",
    "enemy": "bright_red",
    "menu": "bright_white",
    "title": "bright_yellow",
    "atb_ready": "bright_green",
    "atb_fill": "blue",
}

# Element colors
ELEMENT_COLORS = {
    Element.FIRE: "red",
    Element.ICE: "bright_cyan",
    Element.LIGHTNING: "yellow",
    Element.POISON: "magenta",
    Element.HOLY: "bright_white",
    Element.DARK: "dim white",
    Element.WATER: "blue",
    Element.WIND: "green",
    Element.EARTH: "rgb(139,90,43)",
    Element.NONE: "white",
}


def clear_screen():
    """Clear the terminal screen."""
    console.clear()


def print_title():
    """Print the game title in retro style."""
    title = """
[bright_yellow]╔═══════════════════════════════════════════════════════════════╗
║   ███████╗██╗███╗   ██╗ █████╗ ██╗         ██████╗ ██████╗    ║
║   ██╔════╝██║████╗  ██║██╔══██╗██║         ╚════██╗██╔══██╗   ║
║   █████╗  ██║██╔██╗ ██║███████║██║          █████╔╝██║  ██║   ║
║   ██╔══╝  ██║██║╚██╗██║██╔══██║██║         ██╔═══╝ ██║  ██║   ║
║   ██║     ██║██║ ╚████║██║  ██║███████╗    ███████╗██████╔╝   ║
║   ╚═╝     ╚═╝╚═╝  ╚═══╝╚═╝  ╚═╝╚══════╝    ╚══════╝╚═════╝    ║
║                                                               ║
║         [bright_cyan]~ ATB Battle Engine ~[/bright_cyan]                              ║
║                                                               ║
║    [dim]Inspired by Final Fantasy VI (1994)[/dim]                       ║
╚═══════════════════════════════════════════════════════════════╝[/bright_yellow]
"""
    console.print(title)


def create_hp_bar(current: int, maximum: int, width: int = 20) -> Text:
    """Create a visual HP bar."""
    ratio = current / maximum if maximum > 0 else 0
    filled = int(ratio * width)
    empty = width - filled

    color = COLORS["hp"] if ratio > 0.25 else COLORS["hp_low"]

    bar = Text()
    bar.append("█" * filled, style=color)
    bar.append("░" * empty, style="dim white")
    bar.append(f" {current}/{maximum}", style=color)

    return bar


def create_mp_bar(current: int, maximum: int, width: int = 15) -> Text:
    """Create a visual MP bar."""
    ratio = current / maximum if maximum > 0 else 0
    filled = int(ratio * width)
    empty = width - filled

    bar = Text()
    bar.append("█" * filled, style=COLORS["mp"])
    bar.append("░" * empty, style="dim white")
    bar.append(f" {current}/{maximum}", style=COLORS["mp"])

    return bar


def create_atb_bar(gauge: float, width: int = 15) -> Text:
    """Create an ATB gauge bar."""
    ratio = gauge / 100.0
    filled = int(ratio * width)
    empty = width - filled

    color = COLORS["atb_ready"] if gauge >= 100 else COLORS["atb_fill"]

    bar = Text()
    bar.append("▓" * filled, style=color)
    bar.append("░" * empty, style="dim white")

    if gauge >= 100:
        bar.append(" READY!", style="bold bright_green")

    return bar


def print_character_status(char: Character, is_player: bool = True):
    """Print a character's current status."""
    style = COLORS["player"] if is_player else COLORS["enemy"]

    table = Table(
        show_header=False,
        box=DOUBLE if is_player else ROUNDED,
        border_style=style,
        expand=True
    )

    table.add_column("Label", style="bold")
    table.add_column("Value")

    # Name and level
    name_text = Text()
    name_text.append(char.name, style=f"bold {style}")
    name_text.append(f"  Lv.{char.level}", style="dim")
    table.add_row("", name_text)

    # HP
    table.add_row("HP", create_hp_bar(char.current_hp, char.max_hp))

    # MP
    table.add_row("MP", create_mp_bar(char.current_mp, char.max_mp))

    # ATB
    table.add_row("ATB", create_atb_bar(char.atb_gauge))

    console.print(table)


def print_battle_status(player: Character, enemy: Character):
    """Print the full battle status for both combatants."""
    # Create layout
    layout = Layout()
    layout.split_row(
        Layout(name="player", ratio=1),
        Layout(name="enemy", ratio=1)
    )

    console.print()
    console.print(Panel(
        f"[bold {COLORS['enemy']}]{enemy.name}[/bold {COLORS['enemy']}] appears!",
        border_style=COLORS["enemy"]
    ))

    if enemy.description:
        console.print(f"[dim italic]{enemy.description}[/dim italic]")

    if enemy.weakness and enemy.weakness != Element.NONE:
        weakness_color = ELEMENT_COLORS[enemy.weakness]
        console.print(f"[dim](Weakness: [{weakness_color}]{enemy.weakness.value.upper()}[/{weakness_color}])[/dim]")

    console.print()

    # Print both statuses side by side using columns
    table = Table(show_header=False, box=None, expand=True, padding=1)
    table.add_column("Player", ratio=1)
    table.add_column("Enemy", ratio=1)

    # Player panel
    player_table = Table(show_header=False, box=DOUBLE, border_style=COLORS["player"])
    player_table.add_column("Label", style="bold", width=5)
    player_table.add_column("Value")
    player_table.add_row("", Text(f"{player.name}  Lv.{player.level}", style=f"bold {COLORS['player']}"))
    player_table.add_row("HP", create_hp_bar(player.current_hp, player.max_hp))
    player_table.add_row("MP", create_mp_bar(player.current_mp, player.max_mp))
    player_table.add_row("ATB", create_atb_bar(player.atb_gauge))

    # Enemy panel
    enemy_table = Table(show_header=False, box=ROUNDED, border_style=COLORS["enemy"])
    enemy_table.add_column("Label", style="bold", width=5)
    enemy_table.add_column("Value")
    enemy_table.add_row("", Text(enemy.name, style=f"bold {COLORS['enemy']}"))
    enemy_table.add_row("HP", create_hp_bar(enemy.current_hp, enemy.max_hp))
    enemy_table.add_row("MP", create_mp_bar(enemy.current_mp, enemy.max_mp))
    enemy_table.add_row("ATB", create_atb_bar(enemy.atb_gauge))

    table.add_row(player_table, enemy_table)
    console.print(table)


def print_battle_menu(player: Character):
    """Print the battle action menu."""
    menu = Table(
        title="[bold bright_yellow]═══ COMMAND ═══[/bold bright_yellow]",
        show_header=False,
        box=HEAVY,
        border_style="bright_yellow",
        expand=False
    )

    menu.add_column("Option", style="bold bright_white")
    menu.add_column("Description", style="dim")

    menu.add_row("[1] Attack", "Physical attack")
    menu.add_row("[2] Magic", "Cast a spell")
    menu.add_row("[3] Defend", "Reduce damage")
    menu.add_row("[4] Flee", "Escape battle")

    console.print()
    console.print(menu)


def print_spell_menu(spells: list[Spell]):
    """Print available spells."""
    if not spells:
        console.print("[dim]No spells available.[/dim]")
        return

    table = Table(
        title="[bold cyan]═══ MAGIC ═══[/bold cyan]",
        box=ROUNDED,
        border_style="cyan"
    )

    table.add_column("#", style="bold")
    table.add_column("Spell", style="bold bright_white")
    table.add_column("MP", style="cyan")
    table.add_column("Element", style="dim")
    table.add_column("Power", style="yellow")

    for i, spell in enumerate(spells, 1):
        element_color = ELEMENT_COLORS.get(spell.element, "white")
        element_text = spell.element.value.upper() if spell.element != Element.NONE else "-"

        type_indicator = "[green]HEAL[/green]" if spell.heals else f"[{element_color}]{element_text}[/{element_color}]"

        table.add_row(
            str(i),
            spell.name,
            str(spell.mp_cost),
            type_indicator,
            str(spell.base_power)
        )

    table.add_row("[0]", "Cancel", "-", "-", "-")

    console.print()
    console.print(table)


def print_battle_message(message: str, message_type: str = "normal"):
    """Print a battle message with appropriate styling."""
    style_map = {
        "damage": f"bold {COLORS['damage']}",
        "heal": f"bold {COLORS['heal']}",
        "critical": f"bold {COLORS['critical']}",
        "weakness": f"bold {COLORS['weakness']}",
        "info": "dim",
        "normal": "white",
    }

    style = style_map.get(message_type, "white")
    console.print(f"[{style}]> {message}[/{style}]")


def print_victory(player: Character, enemy: Character):
    """Print victory screen."""
    console.print()
    victory_text = """
[bold bright_yellow]╔════════════════════════════════════════╗
║          ★ VICTORY! ★                  ║
╚════════════════════════════════════════╝[/bold bright_yellow]
"""
    console.print(victory_text)
    console.print(f"[green]Defeated [bold]{enemy.name}[/bold]![/green]")
    console.print(f"[cyan]{player.name} - HP: {player.current_hp}/{player.max_hp} | MP: {player.current_mp}/{player.max_mp}[/cyan]")


def print_defeat():
    """Print defeat screen."""
    console.print()
    defeat_text = """
[bold red]╔════════════════════════════════════════╗
║           GAME OVER                    ║
║                                        ║
║      Your party has been defeated...   ║
╚════════════════════════════════════════╝[/bold red]
"""
    console.print(defeat_text)


def print_fled():
    """Print flee message."""
    console.print()
    console.print("[yellow]Got away safely![/yellow]")


def print_biome_selection(biomes: list[str]):
    """Print biome selection menu."""
    table = Table(
        title="[bold bright_yellow]═══ SELECT BIOME ═══[/bold bright_yellow]",
        box=DOUBLE,
        border_style="bright_yellow"
    )

    table.add_column("#", style="bold")
    table.add_column("Location", style="bright_white")

    for i, biome in enumerate(biomes, 1):
        table.add_row(str(i), biome)

    console.print()
    console.print(table)


def print_waiting_for_atb():
    """Print waiting indicator while ATB fills."""
    console.print("[dim]Waiting for ATB gauge...[/dim]", end="\r")


def get_input(prompt: str = "> ") -> str:
    """Get user input with styled prompt."""
    return console.input(f"[bold bright_yellow]{prompt}[/bold bright_yellow]")


def print_separator():
    """Print a visual separator."""
    console.print("[dim]─" * 50 + "[/dim]")


def print_stats_comparison(player: Character, enemy: Character):
    """Print a stats comparison table."""
    table = Table(
        title="[bold]Stats Comparison[/bold]",
        box=ROUNDED,
        border_style="bright_white"
    )

    table.add_column("Stat", style="bold")
    table.add_column(player.name, style=COLORS["player"])
    table.add_column(enemy.name, style=COLORS["enemy"])

    stats = [
        ("Strength", player.strength, enemy.strength),
        ("Magic", player.magic, enemy.magic),
        ("Speed", player.speed, enemy.speed),
        ("Defense", player.defense, enemy.defense),
        ("Mag.Def", player.magic_defense, enemy.magic_defense),
    ]

    for stat_name, p_val, e_val in stats:
        p_style = "green" if p_val > e_val else ("red" if p_val < e_val else "white")
        e_style = "green" if e_val > p_val else ("red" if e_val < p_val else "white")
        table.add_row(stat_name, f"[{p_style}]{p_val}[/{p_style}]", f"[{e_style}]{e_val}[/{e_style}]")

    console.print()
    console.print(table)
