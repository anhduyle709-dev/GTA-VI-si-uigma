import * as THREE from 'three';

export class Player {
  constructor(scene) {
    this.position = new THREE.Vector3(0, 2, 42);
    this.velocity = new THREE.Vector3();
    this.group = new THREE.Group();
    scene.add(this.group);

    const skin = new THREE.MeshStandardMaterial({ color: 0xb77c5e, roughness: 0.85 });
    const shirt = new THREE.MeshStandardMaterial({ color: 0xe9e5dc, roughness: 0.92 });
    const shorts = new THREE.MeshStandardMaterial({ color: 0x5d6849, roughness: 1 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x292d2c, roughness: 0.9 });
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.62, 5, 10), shirt);
    torso.position.y = 1.25; torso.castShadow = true; this.group.add(torso);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.23, 16, 12), skin);
    head.position.set(0, 1.98, 0); head.castShadow = true; this.group.add(head);
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.235, 16, 10, 0, Math.PI*2, 0, Math.PI*0.55), dark);
    hair.position.set(0, 2.04, 0); this.group.add(hair);
    for (const s of [-1,1]) {
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.56, 4, 8), shorts);
      leg.position.set(s*0.16, 0.48, 0); leg.castShadow = true; this.group.add(leg);
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.19,0.11,0.32), dark);
      shoe.position.set(s*0.16,0.09,-0.07); this.group.add(shoe);
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.09,0.48,4,8), skin);
      arm.position.set(s*0.43,1.28,0); arm.rotation.z=s*0.13; arm.castShadow=true; this.group.add(arm);
    }
    this.group.position.copy(this.position);
  }
  update(dt, forward, side, yaw, sprint) {
    const input = new THREE.Vector2(side, forward);
    if (input.lengthSq() > 1) input.normalize();
    const speed = sprint ? 11 : 6;
    const direction = new THREE.Vector3(
      input.x * Math.cos(yaw) + input.y * Math.sin(yaw),
      0,
      input.x * Math.sin(yaw) - input.y * Math.cos(yaw)
    );
    this.position.addScaledVector(direction, speed * dt);
    // Prototype island bounds; the full collision system comes in a later milestone.
    this.position.x = THREE.MathUtils.clamp(this.position.x, -145, 145);
    this.position.z = THREE.MathUtils.clamp(this.position.z, -205, 205);
    this.position.y = 2 + Math.max(0, 5 * Math.exp(-Math.pow((this.position.x+52)/30,2) - Math.pow((this.position.z+70)/35,2)));
    if (direction.lengthSq() > 0.001) this.group.rotation.y = Math.atan2(direction.x, direction.z);
    this.group.position.copy(this.position);
  }
}
