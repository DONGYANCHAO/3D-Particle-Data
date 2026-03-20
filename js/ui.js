export class UIManager {
    constructor(app) {
        this.app = app;
        
        this.tooltip = document.getElementById('data-tooltip');
        this.tooltipValue = this.tooltip.querySelector('.value');
        
        this.dataCard = document.getElementById('data-card');
        this.cardId = document.getElementById('card-id');
        this.cardValue = document.getElementById('card-value');
        this.cardX = document.getElementById('card-x');
        this.cardY = document.getElementById('card-y');
        this.cardZ = document.getElementById('card-z');
        
        this.btnRotate = document.getElementById('btn-rotate');
        this.btnColorMode = document.getElementById('btn-color-mode');
        this.btnReset = document.getElementById('btn-reset');
        
        this.cardTimeout = null;
        
        this.init();
    }

    init() {
        this.btnRotate.addEventListener('click', () => this.toggleRotate());
        this.btnColorMode.addEventListener('click', () => this.toggleColorMode());
        this.btnReset.addEventListener('click', () => this.resetCamera());
    }

    toggleRotate() {
        this.app.toggleAutoRotate();
        this.btnRotate.classList.toggle('active');
    }

    toggleColorMode() {
        this.app.toggleColorMode();
        const mode = this.app.colorMode;
        this.btnColorMode.textContent = mode === 'value' ? '按值着色' : '按位置着色';
    }

    resetCamera() {
        this.app.resetCamera();
    }

    updateHoverInfo(data) {
        if (data) {
            this.tooltipValue.textContent = data.value;
            this.tooltip.classList.add('visible');
        } else {
            this.tooltip.classList.remove('visible');
        }
    }

    showDataCard(data) {
        if (this.cardTimeout) {
            clearTimeout(this.cardTimeout);
        }
        
        this.cardId.textContent = data.id;
        this.cardValue.textContent = data.value;
        this.cardX.textContent = data.x;
        this.cardY.textContent = data.y;
        this.cardZ.textContent = data.z;
        
        this.dataCard.classList.add('visible');
        
        this.cardTimeout = setTimeout(() => {
            this.dataCard.classList.remove('visible');
        }, 3000);
    }
}
