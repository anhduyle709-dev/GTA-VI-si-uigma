
import * as THREE from 'three';

export class Player {
  constructor(scene) {
    this.group = new THREE.Group();
    this.group.name = 'Player';
    scene.add(this.group);

    const material = (color, roughness = 0.85) =>
      new THREE.MeshStandardMaterial({ color, roughness });

    const skin = material(0xc98f68);
    const shirt = material(0xf4f1e9);
    const black = material(0x171717);
    const shoeMat = material(0x252525);

    const camoMaterials = [
      material(0x46513b),
      material(0x6b7049),
      material(0x343c30),
      material(0x8a805e)
    ];

    this.parts = {};

    const addMesh = (parent, name, geometry, mat, position) => {
      const mesh = new THREE.Mesh(geometry, mat);
      mesh.name = name;
      mesh.position.set(...position);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      parent.add(mesh);
      return mesh;
    };

    const addSphere = (parent, name, position, scale, mat) => {
      const mesh = addMesh(
        parent,
        name,
        new THREE.SphereGeometry(1, 24, 16),
        mat,
        position
      );
      mesh.scale.set(...scale);
      this.parts[name] = mesh;
      return mesh;
    };

    const addCylinder = (parent, name, position, radiusTop, radiusBottom, height, mat) => {
      const mesh = addMesh(
        parent,
        name,
        new THREE.CylinderGeometry(
          radiusTop,
          radiusBottom,
          height,
          20
        ),
        mat,
        position
      );
      this.parts[name] = mesh;
      return mesh;
    };

    // =========================
    // TORSO
    // =========================

    addSphere(
      this.group, 'torso',
      [0, 1.48, 0],
      [0.29, 0.39, 0.17],
      skin
    );

    addSphere(
      this.group, 'tankTop',
      [0, 1.55, 0],
      [0.32, 0.30, 0.19],
      shirt
    );

    addCylinder(
      this.group, 'neck',
      [0, 1.91, 0],
      0.09, 0.09, 0.15, skin
    );

    // =========================
    // HEAD
    // =========================

    addSphere(
      this.group, 'head',
      [0, 2.13, 0],
      [0.19, 0.24, 0.18],
      skin
    );

    addSphere(
      this.group, 'leftEar',
      [-0.19, 2.13, 0],
      [0.045, 0.07, 0.045],
      skin
    );

    addSphere(
      this.group, 'rightEar',
      [0.19, 2.13, 0],
      [0.045, 0.07, 0.045],
      skin
    );

    // Eyes
    addSphere(
      this.group, 'leftEye',
      [-0.075, 2.16, 0.158],
      [0.018, 0.025, 0.012],
      black
    );

    addSphere(
      this.group, 'rightEye',
      [0.075, 2.16, 0.158],
      [0.018, 0.025, 0.012],
      black
    );

    // =========================
    // BACKWARDS CAP
    // =========================

    addSphere(
      this.group, 'cap',
      [0, 2.32, 0],
      [0.21, 0.09, 0.20],
      black
    );

    const capBrim = addMesh(
      this.group,
      'capBrim',
      new THREE.BoxGeometry(0.28, 0.025, 0.12),
      black,
      [0, 2.29, -0.19]
    );

    // =========================
    // LEGS
    // =========================

    this.parts.leftLeg = new THREE.Group();
    this.parts.rightLeg = new THREE.Group();

    this.parts.leftLeg.position.set(-0.13, 1.13, 0);
    this.parts.rightLeg.position.set(0.13, 1.13, 0);

    this.group.add(this.parts.leftLeg);
    this.group.add(this.parts.rightLeg);

    const createLeg = (leg, side) => {
      addCylinder(
        leg, side + 'Shorts',
        [0, 0.05, 0],
        0.13, 0.13, 0.22,
        camoMaterials[0]
      );

      addCylinder(
        leg, side + 'Thigh',
        [0, -0.22, 0],
        0.105, 0.12, 0.42,
        camoMaterials[1]
      );

      addSphere(
        leg, side + 'Knee',
        [0, -0.43, 0],
        [0.08, 0.08, 0.08],
        skin
      );

      addCylinder(
        leg, side + 'Shin',
        [0, -0.61, 0],
        0.075, 0.09, 0.38,
        skin
      );

      addSphere(
        leg, side + 'Shoe',
        [0, -0.83, 0.075],
        [0.12, 0.07, 0.19],
        shoeMat
      );
    };

    createLeg(this.parts.leftLeg, 'left');
    createLeg(this.parts.rightLeg, 'right');

    // =========================
    // ARMS
    // =========================

    this.parts.leftArm = new THREE.Group();
    this.parts.rightArm = new THREE.Group();

    this.parts.leftArm.position.set(-0.34, 1.73, 0);
    this.parts.rightArm.position.set(0.34, 1.73, 0);

    this.group.add(this.parts.leftArm);
    this.group.add(this.parts.rightArm);

    const createArm = (arm, side) => {
      addCylinder(
        arm, side + 'UpperArm',
        [0, -0.18, 0],
        0.085, 0.105, 0.36, skin
      );

      addSphere(
        arm, side + 'Elbow',
        [0, -0.37, 0],
        [0.075, 0.075, 0.075],
        skin
      );

      addCylinder(
        arm, side + 'Forearm',
        [0, -0.53, 0],
        0.055, 0.075, 0.30, skin
      );

      addSphere(
        arm, side + 'Hand',
        [0, -0.72, 0],
        [0.065, 0.08, 0.06],
        skin
      );
    };

    createArm(this.parts.leftArm, 'left');
    createArm(this.parts.rightArm, 'right');

    // =========================
    // INITIAL STATE
    // =========================

    this.walkTime = 0;
    this.velocityY = 0;
    this.onGround = true;
    this.moveSpeed = 4;
  }

  update(dt, forward, side, yaw, sprint = false, jump = false, crouch = false) {
    // Movement
    const moving = Math.abs(forward) + Math.abs(side) > 0.01;
    const speed = sprint ? 7 : 4;

    const moveX =
      Math.sin(yaw) * forward +
      Math.cos(yaw) * side;

    const moveZ =
      Math.cos(yaw) * forward -
      Math.sin(yaw) * side;

    const length = Math.hypot(moveX, moveZ) || 1;

    this.group.position.x += moveX / length * speed * dt;
    this.group.position.z += moveZ / length * speed * dt;

    // Face movement direction
    if (moving) {
      const targetYaw = Math.atan2(moveX, moveZ);
      this.group.rotation.y = THREE.MathUtils.lerp(
        this.group.rotation.y,
        targetYaw,
        Math.min(1, dt * 10)
      );
    }

    // Walking animation
    this.walkTime += moving ? dt * (sprint ? 15 : 10) : 0;

    const swing = moving
      ? Math.sin(this.walkTime) * (sprint ? 0.85 : 0.55)
      : 0;

    this.parts.leftLeg.rotation.x = swing;
    this.parts.rightLeg.rotation.x = -swing;

    this.parts.leftArm.rotation.x = -swing * 0.7;
    this.parts.rightArm.rotation.x = swing * 0.7;

    // Jump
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

    // Crouch
    this.group.scale.y = THREE.MathUtils.lerp(
      this.group.scale.y,
      crouch ? 0.75 : 1,
      Math.min(1, dt * 10)
    );

    return speed;
  }
}
