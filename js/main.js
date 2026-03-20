import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ParticleSystem } from './particles.js';
import { BackgroundStars } from './background.js';
import { InteractionManager } from './interaction.js';
import { UIManager } from './ui.js';

class App {
    constructor() {
        this.container = document.getElementById('container');
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.composer = null;
        
        this.particleSystem = null;
        this.backgroundStars = null;
        this.interactionManager = null;
        this.uiManager = null;
        
        this.clock = new THREE.Clock();
        this.autoRotate = true;
        this.colorMode = 'value';
        
        this.init();
    }

    init() {
        this.initScene();
        this.initCamera();
        this.initRenderer();
        this.initControls();
        this.initLights();
        this.initPostProcessing();
        this.initParticleSystem();
        this.initBackground();
        this.initInteraction();
        this.initUI();
        this.initEventListeners();
        this.animate();
    }

    initScene() {
        this.scene = new THREE.Scene();
        this.scene.fog = new THREE.FogExp2(0x000011, 0.0008);
        this.scene.background = new THREE.Color(0x000011);
    }

    initCamera() {
        this.camera = new THREE.PerspectiveCamera(
            60,
            this.width / this.height,
            0.1,
            1000
        );
        this.camera.position.set(0, 30, 60);
    }

    initRenderer() {
        this.renderer = new THREE.WebGLRenderer({ 
            antialias: true,
            alpha: true 
        });
        this.renderer.setSize(this.width, this.height);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.toneMapping = THREE.ReinhardToneMapping;
        this.renderer.toneMappingExposure = 1.5;
        this.container.appendChild(this.renderer.domElement);
    }

    initControls() {
        this.controls = new OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.minDistance = 20;
        this.controls.maxDistance = 150;
        this.controls.autoRotate = true;
        this.controls.autoRotateSpeed = 0.5;
    }

    initLights() {
        const ambientLight = new THREE.AmbientLight(0x222244, 0.5);
        this.scene.add(ambientLight);

        const pointLight1 = new THREE.PointLight(0x00ccff, 2, 100);
        pointLight1.position.set(30, 20, 30);
        this.scene.add(pointLight1);

        const pointLight2 = new THREE.PointLight(0xff00ff, 1.5, 100);
        pointLight2.position.set(-30, -20, -30);
        this.scene.add(pointLight2);

        const pointLight3 = new THREE.PointLight(0x6633ff, 1, 80);
        pointLight3.position.set(0, 30, 0);
        this.scene.add(pointLight3);
    }

    initPostProcessing() {
        this.composer = new EffectComposer(this.renderer);
        
        const renderPass = new RenderPass(this.scene, this.camera);
        this.composer.addPass(renderPass);
        
        const bloomPass = new UnrealBloomPass(
            new THREE.Vector2(this.width, this.height),
            0.8,
            0.4,
            0.85
        );
        this.composer.addPass(bloomPass);
    }

    initParticleSystem() {
        this.particleSystem = new ParticleSystem(this.scene);
    }

    initBackground() {
        this.backgroundStars = new BackgroundStars(this.scene);
    }

    initInteraction() {
        this.interactionManager = new InteractionManager(
            this.camera,
            this.renderer.domElement,
            this.particleSystem,
            this
        );
    }

    initUI() {
        this.uiManager = new UIManager(this);
    }

    initEventListeners() {
        window.addEventListener('resize', () => this.onResize());
    }

    onResize() {
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        
        this.camera.aspect = this.width / this.height;
        this.camera.updateProjectionMatrix();
        
        this.renderer.setSize(this.width, this.height);
        this.composer.setSize(this.width, this.height);
    }

    toggleAutoRotate() {
        this.autoRotate = !this.autoRotate;
        this.controls.autoRotate = this.autoRotate;
    }

    toggleColorMode() {
        this.colorMode = this.colorMode === 'value' ? 'position' : 'value';
        this.particleSystem.setColorMode(this.colorMode);
    }

    resetCamera() {
        this.camera.position.set(0, 30, 60);
        this.controls.target.set(0, 0, 0);
        this.controls.update();
    }

    showDataCard(data) {
        this.uiManager.showDataCard(data);
    }

    updateHoverInfo(data) {
        this.uiManager.updateHoverInfo(data);
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        
        const delta = this.clock.getDelta();
        const elapsed = this.clock.getElapsedTime();
        
        this.controls.update();
        
        if (this.particleSystem) {
            this.particleSystem.update(delta, elapsed);
        }
        
        if (this.backgroundStars) {
            this.backgroundStars.update(elapsed);
        }
        
        if (this.interactionManager) {
            this.interactionManager.update();
        }
        
        this.composer.render();
    }
}

new App();
