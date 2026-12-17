# Vice City World — 3D Open-World Prototype

A fresh browser-based 3D project inspired by tropical open-world city games. This is an original prototype, not an official GTA product.

## Run locally
Because this project uses JavaScript modules, run it from a local web server (not by double-clicking `index.html`).

### Option 1: VS Code
1. Open this folder in VS Code.
2. Install the **Live Server** extension.
3. Right-click `index.html` → **Open with Live Server**.

### Option 2: Python
From this folder run:
```bash
python -m http.server 8000
```
Then visit `http://localhost:8000`.

## Publish on GitHub Pages
1. Create a new public repository.
2. Upload all files and folders, preserving the `src` folder.
3. Open **Settings → Pages**.
4. Choose **Deploy from a branch**, branch `main`, folder `/ (root)`, then Save.
5. Wait for the Pages deployment, then open the published URL.

## Controls
- WASD / Arrow keys: move
- Shift: sprint
- Mouse: rotate camera (click game to lock pointer)
- Esc: release mouse

## Current prototype scope
- Procedural island terrain with hills and a mountainous district
- Ocean, beaches, roads, simple city blocks and palm trees
- Third-person placeholder character and follow camera
- Basic HUD, lighting, fog and shadows

## Next milestones
1. Replace placeholder character with an animated GLB character.
2. Add road/terrain collision and improved island shaping.
3. Add drivable vehicles, traffic and pedestrians.
4. Add PBR asset packs, better materials, water shader and optimized shadows.
