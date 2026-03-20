import * as THREE from 'three';

export class InteractionManager {
    constructor(camera, domElement, particleSystem, app) {
        this.camera = camera;
        this.domElement = domElement;
        this.particleSystem = particleSystem;
        this.app = app;
        
        this.raycaster = new THREE.Raycaster();
        this.raycaster.params.Points.threshold = 0.5;
        this.mouse = new THREE.Vector2();
        
        this.hoveredIndex = -1;
        this.cardTimeout = null;
        
        this.init();
    }

    init() {
        this.domElement.addEventListener('mousemove', (e) => this.onMouseMove(e));
        this.domElement.addEventListener('click', (e) => this.onClick(e));
    }

    onMouseMove(event) {
        this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
    }

    onClick(event) {
        if (this.hoveredIndex >= 0) {
            const data = this.particleSystem.getParticleData(this.hoveredIndex);
            this.app.showDataCard({
                id: data.id,
                value: (data.value * 100).toFixed(1) + '%',
                x: data.x.toFixed(2),
                y: data.y.toFixed(2),
                z: data.z.toFixed(2)
            });
        }
    }

    update() {
        this.raycaster.setFromCamera(this.mouse, this.camera);
        
        const particles = this.particleSystem.particles;
        const intersects = this.raycaster.intersectObject(particles);
        
        if (intersects.length > 0) {
            const index = intersects[0].index;
            
            if (index !== this.hoveredIndex) {
                if (this.hoveredIndex >= 0) {
                    this.particleSystem.highlightParticle(this.hoveredIndex, false);
                }
                
                this.hoveredIndex = index;
                this.particleSystem.highlightParticle(index, true);
                
                const data = this.particleSystem.getParticleData(index);
                this.app.updateHoverInfo({
                    value: (data.value * 100).toFixed(1) + '%'
                });
            }
        } else {
            if (this.hoveredIndex >= 0) {
                this.particleSystem.highlightParticle(this.hoveredIndex, false);
                this.hoveredIndex = -1;
                this.app.updateHoverInfo(null);
            }
        }
    }
}
