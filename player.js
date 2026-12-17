
import * as THREE from 'three';

export class Player {
  constructor(scene) {
    this.group = new THREE.Group();
    scene.add(this.group);

    this.parts = {};

    const mat = (color, roughness = 0.85) =>
      new THREE.MeshStandardMaterial({ color, roughness });

    const skin = mat(0xc98f68);
    const white = mat(0xf1f0e9);
    const black = mat(0x171717);
    const shoeMat = mat(0x242424);
    const camo = [
      mat(0x46513b), mat(0x6b7049),
      mat(0x343c30), mat(0x8a805e)
    ];

    const makePart = (name, geometry, material, parent, x, y, z) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.name = name;
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      parent.add(mesh);
      this.parts[name] = mesh;
      return mesh;
    };

    const sphere = (name, parent, x, y, z, sx, sy, sz, material) =>
      makePart(name,
        new THREE.SphereGeometry(1, 20, 16),
        material, parent, x, y, z
      ).scale.set(sx, sy, sz);

    const cylinder = (name, parent, x, y, z, rt, rb, h, material) =>
      makePart(name,
        new THREE.CylinderGeometry(rt, rb, h, 16),
        material, parent, x, y, z
      );

    // BODY
    sphere('body', this.group, 0, 1.48, 0, 0.29, 0.39, 0.17, skin);

    // WHITE TANK TOP
    sphere('shirt', this.group, 0, 1.55, 0, 0.32, 0.30, 0.19, white);

    // NECK
    cylinder('neck', this.group, 0, 1.91, 0, 0.09, 0.09, 0.15, skin);

    // HEAD
    sphere('head', this.group, 0, 2.13, 0, 0.19, 0.24, 0.18, skin);

    // EARS
    sphere('earL', this.group, -0.19, 2.13, 0, 0.045, 0.07, 0.045, skin);
    sphere('earR', this.group, 0.19, 2.13, 0, 0.045, 0.07, 0.045, skin);

    // BACKWARDS BLACK CAP
    sphere('cap', this.group, 0, 2.32, 0, 0.21, 0.09, 0.20, black);
    const brim = makePart(
      'capBrim',
      new THREE.BoxGeometry(0.28, 0.025, 0.12),
      black, this.group, 0, 2.29, 0.19
    );
    brim.rotation.x = -0.12;

    // LEGS
    this.parts.legL = new THREE.Group();
    this.parts.legR = new THREE.Group();

    this.parts.legL.position.set(-0.13, 1.13, 0);
    this.parts.legR.position.set(0.13, 1.13, 0);

    this.group.add(this.parts.legL, this.parts.legR);

    for (const [name, leg] of [
      ['left', this.parts.legL],
      ['right', this.parts.legR]
    ]) {
      const color = camo;

      cylinder(name + 'Thigh', leg, 0, -0.22, 0, 0.105, 0.12, 0.42, color[0]);
      cylinder(name + 'Shorts', leg, 0, 0.08, 0, 0.13, 0.13, 0.22, color[1]);
      cylinder(name + 'Shin', leg, 0, -0.59, 0, 0.075, 0.09, 0.42, skin);
      sphere(name + 'Knee', leg, 0, -0.43, 0, 0.08, 0.08, 0.08, skin);
      sphere(name + 'Shoe', leg, 0, -0.83, 0.075, 0.12, 0.07, 0.19, shoeMat);
    }

    // ARMS
    this.parts.armL = new THREE.Group();
    this.parts.armR = new THREE.Group();

    this.parts.armL.position.set(-0.34, 1.73, 0);
    this.parts.armR.position.set(0.34, 1.73, 0);

    this.group.add(this.parts.armL, this.parts.armR);

    for (const [name, arm] of [
      ['left', this.parts.armL],
      ['right', this.parts.armR]
    ]) {
      cylinder(name + 'UpperArm', arm, 0, -0.18, 0, 0.085, 0.105, 0.36, skin);
      sphere(name + 'Elbow', arm, 0, -0.37, 0, 0.075, 0.075, 0.075, skin);
      cylinder(name + 'Forearm', arm, 0, -0.53, 0, 0.055, 0.075, 0.30, skin);
      sphere(name + 'Hand', arm, 0, -0.72, 0, 0.065, 0.08, 0.06, skin);
    }

    // Simple eyes
    sphere('eyeL', this.group, -0.075, 2.16, 0.158, 0.018, 0.025, 0.012, black);
    sphere('eyeR', this.group, 0.075, 2.16, 0.158, 0.018, 0.025, 0.012, black);

    this.group.position.set(0, 0, 0);

    this.walkTime = 0;
    this.velocityY = 0;
    this.onGround = true;
    this.speed = 4;
  }

  update(dt, forward, side, yaw, sprint = false, jump = false, crouch = false) {
    this.group.rotation.y = yaw;

    const moving = Math.abs(forward) + Math.abs(side) > 0.01;
    const speed = sprint ? 7 : 4;

    this.walkTime += moving ? dt * speed * 2.5 : 0;

    const swing = moving ? Math.sin(this.walkTime) * 0.65 : 0;

    this.parts.legL.rotation.x = swing;
    this.parts.legR.rotation.x = -swing;

    this.parts.armL.rotation.x = -swing * 0.65;
    this.parts.armR.rotation.x = swing * 0.65;

    this.parts.body.rotation.x = crouch ? 0.18 : 0;
    this.parts.head.rotation.x = crouch ? -0.12 : 0;

    if (jump && this.onGround) {
      this.velocityY = 6;
      this.onGround = false;
    }

    this.velocityY -= 16 * dt;
    this.group.position.y += this.velocityY * dt;

    if (this.group.position.y <= 0) {
      this.group.position.y = 0;
      this.velocityY = 0;
      this.onGround = true;
    }

    return speed;
  }
}
