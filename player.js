
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { getTerrainHeight } from './world.js';

export class Player {
  constructor(scene) {
    this.scene = scene;
    this.position = new THREE.Vector3(0, 0, 42);
    this.velocityY = 0;
    this.grounded = true;
    this.crouching = false;
    this.loaded = false;

    this.group = new THREE.Group();
    scene.add(this.group);

    this.mixer = null;
    this.actions = {};
    this.currentAction = null;

    this.loadCharacter();
  }

  async loadCharacter() {
    const loader = new GLTFLoader();

    try {
      const gltf = await loader.loadAsync('./assets/player.glb');

      const model = gltf.scene;

      // Normalize character height to approximately 1.8 meters
      const bounds = new THREE.Box3().setFromObject(model);
      const size = new THREE.Vector3();
      bounds.getSize(size);

      const scale = 1.8 / Math.max(size.y, 0.01);
      model.scale.setScalar(scale);

      model.position.y = -bounds.min.y * scale;

      model.traverse(object => {
        if (object.isMesh) {
          object.castShadow = true;
          object.receiveShadow = true;
          if (object.material) {
            object.material.needsUpdate = true;
          }
        }
      });

      this.group.add(model);

      this.mixer = new THREE.AnimationMixer(model);

      const clips = gltf.animations;

      const find = (...names) => clips.find(clip =>
        names.some(name =>
          clip.name.toLowerCase().includes(name.toLowerCase())
        )
      );

      const animations = {
        idle: find('idle', 'standing'),
        walk: find('walk', 'walking'),
        run: find('run', 'running'),
        sprint: find('sprint'),
        jump: find('jump'),
        crouch: find('crouch', 'crouching'),
        crouchWalk: find('crouch walk', 'crouch_walk')
      };

      for (const [name, clip] of Object.entries(animations)) {
        if (clip) {
          this.actions[name] = this.mixer.clipAction(clip);
        }
      }

      this.loaded = true;
      this.play('idle');

      console.log('Character loaded:', clips.map(c => c.name));

    } catch (error) {
      console.error('Cannot load player.glb:', error);
    }
  }

  play(name) {
    const next = this.actions[name] || this.actions.idle;

    if (!next || next === this.currentAction) return;

    next.reset();
    next.enabled = true;
    next.setEffectiveTimeScale(1);
    next.setEffectiveWeight(1);
    next.fadeIn(0.2);

    if (this.currentAction) {
      this.currentAction.fadeOut(0.2);
    }

    next.play();
    this.currentAction = next;
  }

  update(dt, forward, side, yaw, sprint, jump, crouch) {
    const input = new THREE.Vector2(side, forward);

    if (input.lengthSq() > 1) input.normalize();

    const moving = input.lengthSq() > 0.001;

    this.crouching = crouch;

    let speed = crouch ? 2.2 : sprint ? 8.5 : 4.5;

    const direction = new THREE.Vector3(
      input.x * Math.cos(yaw) + input.y * Math.sin(yaw),
      0,
      input.x * Math.sin(yaw) - input.y * Math.cos(yaw)
    );

    this.position.addScaledVector(direction, speed * dt);

    this.position.x = THREE.MathUtils.clamp(
      this.position.x, -145, 145
    );

    this.position.z = THREE.MathUtils.clamp(
      this.position.z, -205, 205
    );

    const ground = getTerrainHeight(
      this.position.x,
      this.position.z
    );

    // Jump physics
    if (jump && this.grounded && !crouch) {
      this.velocityY = 7.5;
      this.grounded = false;
    }

    if (!this.grounded) {
      this.velocityY -= 19 * dt;
      this.position.y += this.velocityY * dt;

      if (this.position.y <= ground) {
        this.position.y = ground;
        this.velocityY = 0;
        this.grounded = true;
      }
    } else {
      this.position.y = ground;
    }

    if (moving) {
      this.group.rotation.y = Math.atan2(
        direction.x,
        direction.z
      );
    }

    this.group.position.copy(this.position);

    // Animation state machine
    if (this.loaded) {
      if (!this.grounded) {
        this.play('jump');
      } else if (crouch && moving) {
        this.play('crouchWalk');
      } else if (crouch) {
        this.play('crouch');
      } else if (moving && sprint) {
        this.play('sprint');
      } else if (moving) {
        this.play('walk');
      } else {
        this.play('idle');
      }

      this.mixer.update(dt);
    }
  }
}
