# Emberfall: The Emberwild Saga

An unofficial, non-commercial fantasy RPG fan project. This is not an endorsed tabletop product or a licensed computer game.

Open **`index.html`** in a recent browser. No installation, build or internet connection is needed. All artwork is drawn in the browser. For a stable local web address, run `python3 -m http.server 8000` here and visit `http://localhost:8000/`. Each browser plays its own single-player game.

## Your first commission

1. Choose **New Game → The Cellars of Thornwick → Assemble the Company**. Add all six waiting heroes in order, then Begin. The first three able adventurers form the front rank. New custom recruits in a level-one adventure need to buy equipment.
2. From the village entrance, walk **eight steps north**, turn right and walk east into the Elder’s Longhouse. The Hall offers the main job and the widow’s optional commission. Check **Journal** at any time.
3. Return to the middle street and walk north to the brewery stairs. Search near suspicious walls and look for the brass key. The door back to town is beside the cellar entrance.
4. Open a hero’s sheet to use healing magic, change equipment or select spells for the next rest. At the inn you can rest, reorganize the roster and save. Visit the training yard to pay for earned levels.
5. Return to the Hall to collect rewards. If you did the work before taking the job, accept it and **Report**. Be sure any requested object is in an active party member’s pack.

The saga continues through **The Hollow Vaults**, **Barrow of the Iron King** and **The Witch-Queen of Ravenmoor**. There are also ten adventures in each of five level bands. Each adventure has a fixed world, but encounters and dice rolls vary. Use **Menu → Campaign** in town to travel with your company, including back to earlier adventures. The journey takes two weeks. Veterans keep their gear; buy silver or enchanted arms before facing enemies immune to ordinary weapons.

## Controls

| Context | Controls |
| --- | --- |
| Town or dungeon | **W/S** forward/back, **A/D** turn, **Q/E** strafe. Arrows also work. Walk forward into service doors or the gate. **F** searches adjacent tiles. |
| Wilderness | **W/A/S/D** or arrows move north/west/south/east; **Q/E/Z/C** move diagonally. Click or tap for one step. **Enter** or **Visit** revisits a site. Roads and bridges are faster. Camp after ten hours to avoid fatigue. |
| Exploration | **R** camp, **P** party, **1–6** sheets, **M** map, **J** journal, **B** bestiary, **Esc** menu. Click the corner map to enlarge it. |
| Combat | Click blue tiles to move or enemies to attack. Arrow keys or **W/A/S/D** step or attack. **C** cast, **U** use item, **T** turn undead, **H** hide, **Esc** cancel targeting, **Space/Enter** end turn, **Q** toggle automatic battle. |
| Touch | Tap **✥** to cycle right, left, both pads and off. Hold a direction to repeat. Tap portraits for sheets and use the action bar for commands. |

Lower armor class and THAC0 are better. Missiles need a clear shot and no adjacent enemies. Leaving melee can provoke a free attack. Surprise can cost a whole round. Area attacks may injure friends. Taking a hit can interrupt spellcasting for that round. A hero at zero HP is down: bandage or heal them before they bleed out at −10. Retreat from the edge one character at a time. Auto-Battle handles movement and weapon attacks; stop it to cast or use items.

**Prepared** spells are the plan for the next rest; **ready** copies are the ones available now. Changing the plan does not grant casts. Rest at the inn to recover safely. Outside town, monsters may interrupt camp. Poison continues to advance with game time.

## Saving

Use **Menu → Save** for three manual slots. The separate autosave records checkpoints, not every step. Continue opens the most recent save. Load resumes in place; **New Game → Bring** imports a company to a new hub without overwriting its manual slot. Import omits earlier journal, bestiary and ground piles; ordinary campaign travel retains them.

Saves use local browser storage. Moving the folder, changing browsers or switching between a file and a server may put you in a different storage area. Clearing site data can erase saves. Some browsers restrict storage for local files or private windows.

## Verification

`node verify.mjs` runs optional offline checks of the generated world, registry references, traversal and rules. Node is not used by the game. This is an independent implementation from the written specification; map layouts, descriptive text and some rules differ from the referenced snapshot.
