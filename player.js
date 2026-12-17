
import * as THREE from 'three';
import { getTerrainHeight } from './world.js';

export class Player {
  constructor(scene) {
    this.position = new THREE.Vector3(0, 0, 42);

    // Spawn exactly on the terrain
    this.position.y = getTerrainHeight(
      this.position.x,
      this.position.z
    ) + 0.05;

    this.group = new THREE.Group();
    scene.add(this.group);

    const skin = new THREE.MeshStandardMaterial({
      color: 0xb77c5e,
      roughness: 0.85
    });

    const shirt = new THREE.MeshStandardMaterial({
      color: 0xe9e5dc,
      roughness: 0.92
    });

    const shorts = new THREE.MeshStandardMaterial({
      color: 0x5d6849,
      roughness: 1
    });

    const dark = new THREE.MeshStandardMaterial({
      color: 0x292d2c,
      roughness: 0.9
    });

    // Body
    const torso = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.34, 0.62, 5, 10),
      shirt
    );

    torso.position.y = 1.25;
    torso.castShadow = true;
    this.group.add(torso);

    // Head
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.23, 16, 12),
      skin
    );

    head.position.y = 1.98;
    head.castShadow = true;
    this.group.add(head);

    // Hair
    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(
        0.235, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55
      ),
      dark
    );

    hair.position.y = 2.04;
    this.group.add(hair);

    // Arms and legs
    for (const s of [-1, 1]) {

      const leg = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.115, 0.56, 4, 8),
        shorts
      );

      leg.position.set(s * 0.16, 0.48, 0);
      leg.castShadow = true;
      this.group.add(leg);

      const shoe = new THREE.Mesh(
        new THREE.BoxGeometry(0.19, 0.11, 0.32),
        dark
      );

      shoe.position.set(s * 0.16, 0.09, -0.07);
      this.group.add(shoe);

      const arm = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.09, 0.48, 4, 8),
        skin
      );

      arm.position.set(s * 0.43, 1.28, 0);
      arm.rotation.z = s * 0.13;
      arm.castShadow = true;
      this.group.add(arm);
    }

    this.group.position.copy(this.position);
  }

  update(dt, forward, side, yaw, sprint) {

    const input = new THREE.Vector2(side, forward);

    if (input.lengthSq() > 1) {
      input.normalize();
    }

    const speed = sprint ? 11 : 6;

    const direction = new THREE.Vector3(
      input.x * Math.cos(yaw) + input.y * Math.sin(yaw),
      0,
      input.x * Math.sin(yaw) - input.y * Math.cos(yaw)
    );

    // Movement
    this.position.addScaledVector(direction, speed * dt);

    // Island boundaries
    this.position.x = THREE.MathUtils.clamp(
      this.position.x, -145, 145
    );

    this.position.z = THREE.MathUtils.clamp(
      this.position.z, -205, 205
    );

    // IMPORTANT: Follow the actual terrain height
    const groundHeight = getTerrainHeight(
      this.position.x,
      this.position.z
    );

    this.position.y = groundHeight + 0.05;

    // Character direction
    if (direction.lengthSq() > 0.001) {
      this.group.rotation.y = Math.atan2(
        direction.x,
        direction.z
      );
    }

    this.group.position.copy(this.position);
  }
}
