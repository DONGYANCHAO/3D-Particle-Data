import * as THREE from 'three';

export class ParticleSystem {
    constructor(scene) {
        this.scene = scene;
        this.particleCount = 3000;
        this.particles = null;
        this.particleData = [];
        this.colorMode = 'value';
        this.flowParticles = [];
        
        this.init();
    }

    init() {
        this.createParticleTexture();
        this.createParticles();
        this.createFlowParticles();
    }

    createParticleTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 64;
        canvas.height = 64;
        const ctx = canvas.getContext('2d');
        
        const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
        gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
        gradient.addColorStop(0.2, 'rgba(255, 255, 255, 0.8)');
        gradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.3)');
        gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 64, 64);
        
        this.texture = new THREE.CanvasTexture(canvas);
    }

    createParticles() {
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(this.particleCount * 3);
        const colors = new Float32Array(this.particleCount * 3);
        const sizes = new Float32Array(this.particleCount);
        const baseSizes = new Float32Array(this.particleCount);
        
        for (let i = 0; i < this.particleCount; i++) {
            const data = this.generateParticlePosition(i);
            
            positions[i * 3] = data.x;
            positions[i * 3 + 1] = data.y;
            positions[i * 3 + 2] = data.z;
            
            const value = Math.random();
            this.particleData.push({
                id: i,
                value: value,
                x: data.x,
                y: data.y,
                z: data.z,
                radius: data.radius,
                theta: data.theta,
                phi: data.phi
            });
            
            const color = this.getColorByValue(value);
            colors[i * 3] = color.r;
            colors[i * 3 + 1] = color.g;
            colors[i * 3 + 2] = color.b;
            
            const size = this.getSizeByValue(value);
            sizes[i] = size;
            baseSizes[i] = size;
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
        
        this.baseSizes = baseSizes;
        
        const material = new THREE.ShaderMaterial({
            uniforms: {
                uTexture: { value: this.texture },
                uTime: { value: 0 }
            },
            vertexShader: `
                attribute float size;
                varying vec3 vColor;
                uniform float uTime;
                
                void main() {
                    vColor = color;
                    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
                    gl_PointSize = size * (300.0 / -mvPosition.z);
                    gl_Position = projectionMatrix * mvPosition;
                }
            `,
            fragmentShader: `
                uniform sampler2D uTexture;
                varying vec3 vColor;
                
                void main() {
                    vec4 texColor = texture2D(uTexture, gl_PointCoord);
                    gl_FragColor = vec4(vColor, 1.0) * texColor;
                }
            `,
            transparent: true,
            vertexColors: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });
        
        this.particles = new THREE.Points(geometry, material);
        this.scene.add(this.particles);
    }

    generateParticlePosition(index) {
        const maxRadius = 25;
        const spiralArms = 3;
        const spiralTightness = 0.5;
        
        const armIndex = index % spiralArms;
        const progressInArm = Math.floor(index / spiralArms) / (this.particleCount / spiralArms);
        
        const radius = progressInArm * maxRadius + (Math.random() - 0.5) * 3;
        const baseAngle = armIndex * (Math.PI * 2 / spiralArms);
        const spiralAngle = baseAngle + progressInArm * Math.PI * 4 * spiralTightness;
        const angle = spiralAngle + (Math.random() - 0.5) * 0.5;
        
        const heightSpread = Math.exp(-radius / 15) * 5;
        const y = (Math.random() - 0.5) * heightSpread;
        
        const x = radius * Math.cos(angle);
        const z = radius * Math.sin(angle);
        
        return {
            x: x,
            y: y,
            z: z,
            radius: radius,
            theta: angle,
            phi: Math.atan2(y, radius)
        };
    }

    getColorByValue(value) {
        let r, g, b;
        
        if (value < 0.3) {
            const t = value / 0.3;
            r = 0;
            g = 0.8 * (1 - t) + 0.5 * t;
            b = 1;
        } else if (value < 0.7) {
            const t = (value - 0.3) / 0.4;
            r = 0.4 * t;
            g = 0.5 * (1 - t) + 0.2 * t;
            b = 1 * (1 - t) + 1 * t;
        } else {
            const t = (value - 0.7) / 0.3;
            r = 0.4 + 0.6 * t;
            g = 0.2 * (1 - t);
            b = 1 * (1 - t) + 0.4 * t;
        }
        
        return new THREE.Color(r, g, b);
    }

    getColorByPosition(radius, maxRadius) {
        const t = radius / maxRadius;
        let r, g, b;
        
        if (t < 0.3) {
            r = 0;
            g = 0.8;
            b = 1;
        } else if (t < 0.6) {
            const localT = (t - 0.3) / 0.3;
            r = 0.4 * localT;
            g = 0.5;
            b = 1;
        } else {
            const localT = (t - 0.6) / 0.4;
            r = 0.4 + 0.6 * localT;
            g = 0.5 - 0.3 * localT;
            b = 1 - 0.6 * localT;
        }
        
        return new THREE.Color(r, g, b);
    }

    getSizeByValue(value) {
        const minSize = 0.05;
        const maxSize = 0.25;
        return minSize + (maxSize - minSize) * value;
    }

    setColorMode(mode) {
        this.colorMode = mode;
        const colors = this.particles.geometry.attributes.color.array;
        const maxRadius = 25;
        
        for (let i = 0; i < this.particleCount; i++) {
            const data = this.particleData[i];
            let color;
            
            if (mode === 'value') {
                color = this.getColorByValue(data.value);
            } else {
                color = this.getColorByPosition(data.radius, maxRadius);
            }
            
            colors[i * 3] = color.r;
            colors[i * 3 + 1] = color.g;
            colors[i * 3 + 2] = color.b;
        }
        
        this.particles.geometry.attributes.color.needsUpdate = true;
    }

    createFlowParticles() {
        const flowCount = 20;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(flowCount * 3);
        const colors = new Float32Array(flowCount * 3);
        const sizes = new Float32Array(flowCount);
        
        for (let i = 0; i < flowCount; i++) {
            const armIndex = i % 3;
            const progress = Math.random();
            
            this.flowParticles.push({
                armIndex: armIndex,
                progress: progress,
                speed: 0.001 + Math.random() * 0.002,
                offset: Math.random() * Math.PI * 2
            });
            
            positions[i * 3] = 0;
            positions[i * 3 + 1] = 0;
            positions[i * 3 + 2] = 0;
            
            colors[i * 3] = 1;
            colors[i * 3 + 1] = 0.9;
            colors[i * 3 + 2] = 0.5;
            
            sizes[i] = 0.4;
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
        
        const material = new THREE.ShaderMaterial({
            uniforms: {
                uTexture: { value: this.texture }
            },
            vertexShader: `
                attribute float size;
                varying vec3 vColor;
                
                void main() {
                    vColor = color;
                    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
                    gl_PointSize = size * (300.0 / -mvPosition.z);
                    gl_Position = projectionMatrix * mvPosition;
                }
            `,
            fragmentShader: `
                uniform sampler2D uTexture;
                varying vec3 vColor;
                
                void main() {
                    vec4 texColor = texture2D(uTexture, gl_PointCoord);
                    gl_FragColor = vec4(vColor, 1.0) * texColor;
                }
            `,
            transparent: true,
            vertexColors: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });
        
        this.flowPoints = new THREE.Points(geometry, material);
        this.scene.add(this.flowPoints);
    }

    updateFlowParticles(elapsed) {
        const positions = this.flowPoints.geometry.attributes.position.array;
        const maxRadius = 25;
        const spiralTightness = 0.5;
        
        for (let i = 0; i < this.flowParticles.length; i++) {
            const flow = this.flowParticles[i];
            flow.progress += flow.speed;
            
            if (flow.progress > 1) {
                flow.progress = 0;
            }
            
            const radius = flow.progress * maxRadius;
            const baseAngle = flow.armIndex * (Math.PI * 2 / 3);
            const spiralAngle = baseAngle + flow.progress * Math.PI * 4 * spiralTightness;
            const angle = spiralAngle + flow.offset * 0.1;
            
            positions[i * 3] = radius * Math.cos(angle);
            positions[i * 3 + 1] = Math.sin(elapsed * 2 + flow.offset) * 0.5;
            positions[i * 3 + 2] = radius * Math.sin(angle);
        }
        
        this.flowPoints.geometry.attributes.position.needsUpdate = true;
    }

    update(delta, elapsed) {
        this.particles.rotation.y += delta * 0.05;
        
        const sizes = this.particles.geometry.attributes.size.array;
        for (let i = 0; i < this.particleCount; i++) {
            const baseSize = this.baseSizes[i];
            const pulse = Math.sin(elapsed * 2 + i * 0.1) * 0.15;
            sizes[i] = baseSize * (1 + pulse);
        }
        this.particles.geometry.attributes.size.needsUpdate = true;
        
        this.particles.material.uniforms.uTime.value = elapsed;
        
        this.updateFlowParticles(elapsed);
    }

    getParticleData(index) {
        return this.particleData[index];
    }

    highlightParticle(index, highlight) {
        const colors = this.particles.geometry.attributes.color.array;
        const sizes = this.particles.geometry.attributes.size.array;
        const data = this.particleData[index];
        
        if (highlight) {
            colors[index * 3] = 1;
            colors[index * 3 + 1] = 0.85;
            colors[index * 3 + 2] = 0;
            sizes[index] = this.baseSizes[index] * 2;
        } else {
            let color;
            if (this.colorMode === 'value') {
                color = this.getColorByValue(data.value);
            } else {
                color = this.getColorByPosition(data.radius, 25);
            }
            colors[index * 3] = color.r;
            colors[index * 3 + 1] = color.g;
            colors[index * 3 + 2] = color.b;
            sizes[index] = this.baseSizes[index];
        }
        
        this.particles.geometry.attributes.color.needsUpdate = true;
        this.particles.geometry.attributes.size.needsUpdate = true;
    }
}
