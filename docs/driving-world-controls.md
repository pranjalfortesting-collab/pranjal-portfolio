# Driving world controls

Open **Garage & world settings** at the upper right of the 3D view.

- Choose a coupe, sedan, SUV, or pickup. Vehicle types have different acceleration and steering response.
- W/A/S/D or arrow keys drive. Space or Shift accelerates with boost. F allows more sideways slip. R resets.
- Choose clear weather, rain, or mist. Rain lowers road grip and adds wet materials, puddles and droplets in the close camera views.
- Select day, night, the site theme, or an automatic cycle. A full automatic cycle takes ten minutes.
- Follow mode uses the existing chase/top camera control. Cockpit and hood provide close views.
- Photo mode pauses the player's movement. Drag to orbit, scroll to zoom, then choose Save photo. Street activity continues.
- Enable Engine & ambience for synthesized engine, road, rain and bird sounds. Sound defaults to off.
- Auto uses a lighter street scene and adjusts resolution with frame rate. Low further reduces resolution, traffic and vegetation. High adds real-time shadows, detailed building entrances, parked cars, bus shelters, extra scenery and pedestrians. All modes use the same WebP surface textures.
- Click a landmark ring or press E nearby to open its portfolio exhibit. The exhibits use the existing project and experience content.

The vehicles, people and scenery are procedural models. Traffic follows the perimeter loop with stops at its signals and proximity stopping near the player. Pedestrians follow scripted sidewalk paths. The driving model approximates grip and body motion, with collision response for the boundary, crates and moving traffic. It is not a full vehicle or pedestrian physics simulation.

Implementation has not been run or visually checked, following the requested workflow. Browser appearance, frame rate, audio and photo export still need validation.
