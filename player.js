
import * as THREE from 'three';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
import { getTerrainHeight } from './world.js';

export class Player {
  constructor(scene) {
    this.scene = scene;
    this.position = new THREE.Vector3(0, 0, 42);
    this.group = new THREE.Group();

    this.scene.add(this.group);

    this.mixer = null;
    this.walkAction = null;
    this.idleAction = null;
    this.currentAction = null;

    this.loaded = false;
    this.grounded = true;
    this.velocityY = 0;
    this.jumpWasDown = false;

    this.loadCharacter();
  }

  async loadCharacter() {
    const loader = new FBXLoader();

    try {
      console.log('Loading character...');

      // Load character model
      const model = await loader.loadAsync(
        './assets/Ch06_nonPBR.fbx'
      );

      model.traverse(obj => {
        if (obj.isMesh) {
          obj.castShadow = true;
          obj.receiveShadow = true;

          if (obj.material) {
            const materials = Array.isArray(obj.material)
              ? obj.material
              : [obj.material];

            materials.forEach(mat => {
              mat.needsUpdate = true;
            });
          }
        }
      });

      // Normalize character height
      const bounds = new THREE.Box3().setFromObject(model);
      const size = new THREE.Vector3();
      bounds.getSize(size);

      const scale = 1.8 / Math.max(size.y, 0.001);
      model.scale.setScalar(scale);
      model.position.y = -bounds.min.y * scale;

      this.group.add(model);

      // Create animation mixer
      this.mixer = new THREE.AnimationMixer(model);

      // Load walking animation
      const walkFBX = await loader.loadAsync(
        './assets/Walking.fbx'
      );

      if (!walkFBX.animations.length) {
        throw new Error('Walking.fbx contains no animation clips');
      }

      const clip = walkFBX.animations[0].clone();

      // Match Mixamo bone prefixes
      const skeletons = [];

      model.traverse(obj => {
        if (obj.isSkinnedMesh && obj.skeleton) {
          skeletons.push(...obj.skeleton.bones);
        }
      });

      const hips = skeletons.find(b =>
        b.name.endsWith(':Hips') || b.name === 'Hips'
      );

      const targetPrefix = hips?.name.includes(':')
        ? hips.name.split(':')[0] + ':'
        : '';

      clip.tracks.forEach(track => {
        if (targetPrefix) {
          track.name = track.name.replace(
            /mixamorig\d*:/g,
            targetPrefix
          );
        }
      });

      this.walkAction = this.mixer.clipAction(clip);
      this.walkAction.setLoop(
        THREE.LoopRepeat,
        Infinity
      );

      // Use embedded idle animation if available
      const idleClip = model.animations.find(a =>
        a.name.toLowerCase().includes('idle')
      );

      if (idleClip) {
        this.idleAction = this.mixer.clipAction(idleClip);
        this.idleAction.setLoop(THREE.LoopRepeat, Infinity);
        this.play('idle');
      } else {
        this.play('walk');
        this.walkAction.paused = true;
      }

      this.loaded = true;

      console.log('Character loaded successfully!');
      console.log('Available model animations:',
        model.animations.map(a => a.name)
      );

    } catch (error) {
      console.error('Character loading failed:', error);
    }
  }

  play(name) {
    let next;

    if (name === 'idle' && this.idleAction) {
      next = this.idleAction;
    } else {
      next = this.walkAction;
    }

    if (!next || next === this.currentAction) return;

    next.reset();
    next.enabled = true;
    next.paused = false;
    next.setEffectiveWeight(1);
    next.fadeIn(0.2);
    next.play();

    if (this.currentAction) {
      this.currentAction.fadeOut(0.2);
    }

    this.currentAction = next;
  }

  update(dt, forward, side, yaw, sprint, jump, crouch) {
    const input = new THREE.Vector2(side, forward);

    if (input.lengthSq() > 1) input.normalize();

    const moving = input.lengthSq() > 0.001;

    const direction = new THREE.Vector3(
      input.x * Math.cos(yaw) + input.y * Math.sin(yaw),
      0,
      input.x * Math.sin(yaw) - input.y * Math.cos(yaw)
    );

    const speed = crouch ? 2 : sprint ? 8 : 4.5;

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
    if (jump && !this.jumpWasDown && this.grounded && !crouch) {
      this.velocityY = 7.5;
      this.grounded = false;
    }

    this.jumpWasDown = jump;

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

    if (this.loaded) {
      if (!this.grounded) {
        // No jump clip has been supplied yet.
        if (this.walkAction) this.walkAction.paused = true;
      } else if (moving) {
        this.play('walk');

        if (this.walkAction) {
          this.walkAction.paused = false;
          this.walkAction.timeScale = sprint ? 1.5 : crouch ? 0.65 : 1;
        }
      } else {
        if (this.idleAction) {
          this.play('idle');
        } else if (this.walkAction) {
          this.walkAction.paused = true;
        }
      }

      this.mixer.update(dt);
    }
  }
}
