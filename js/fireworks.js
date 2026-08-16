/* ============================================
   CAMPO MINADO PRO - SISTEMA DE FOGOS
   Canvas Fireworks Engine - Ultra Premium
   ============================================ */

class FireworksEngine {
    constructor() {
        this.canvas = document.getElementById('fireworksCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.rockets = [];
        this.active = false;
        this.animationId = null;
        
        this.resize();
        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    start(duration = 5000) {
        this.active = true;
        this.loop();
        
        // Lançar fogos automaticamente
        const interval = setInterval(() => {
            if (!this.active) {
                clearInterval(interval);
                return;
            }
            this.launchRocket();
        }, 300);
        
        setTimeout(() => {
            this.active = false;
            clearInterval(interval);
        }, duration);
    }

    launchRocket(x, y, targetY) {
        const startX = x || Math.random() * this.canvas.width;
        const startY = y || this.canvas.height;
        const endY = targetY || this.canvas.height * 0.2 + Math.random() * this.canvas.height * 0.3;
        
        this.rockets.push({
            x: startX,
            y: startY,
            targetY: endY,
            speed: 8 + Math.random() * 6,
            color: this.randomColor(),
            trail: []
        });
    }

    randomColor() {
        const colors = [
            '#ff1744', '#f50057', '#d500f9', '#651fff',
            '#3d5afe', '#00b0ff', '#00e5ff', '#1de9b6',
            '#00e676', '#76ff03', '#ffea00', '#ff9100',
            '#ff6d00', '#ff3d00', '#ffffff', '#ff4081'
        ];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    explode(x, y, color) {
        const particleCount = 60 + Math.random() * 60;
        
        for (let i = 0; i < particleCount; i++) {
            const angle = (Math.PI * 2 / particleCount) * i + Math.random() * 0.5;
            const speed = 2 + Math.random() * 6;
            const size = 1 + Math.random() * 3;
            
            this.particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                size: size,
                color: color || this.randomColor(),
                alpha: 1,
                decay: 0.008 + Math.random() * 0.012,
                gravity: 0.05 + Math.random() * 0.05,
                trail: []
            });
        }
        
        // Partículas brilhantes extras
        for (let i = 0; i < 20; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 1 + Math.random() * 3;
            
            this.particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                size: 4 + Math.random() * 4,
                color: '#ffffff',
                alpha: 1,
                decay: 0.02 + Math.random() * 0.02,
                gravity: 0.02,
                trail: [],
                glow: true
            });
        }
    }

    loop() {
        if (!this.active && this.particles.length === 0 && this.rockets.length === 0) {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
            this.animationId = null;
            return;
        }
        
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Atualizar e desenhar rockets
        for (let i = this.rockets.length - 1; i >= 0; i--) {
            const rocket = this.rockets[i];
            
            // Rastro
            rocket.trail.push({ x: rocket.x, y: rocket.y });
            if (rocket.trail.length > 10) rocket.trail.shift();
            
            // Mover
            rocket.y -= rocket.speed;
            rocket.x += Math.sin(rocket.y * 0.02) * 0.5;
            
            // Desenhar rastro
            this.ctx.beginPath();
            this.ctx.strokeStyle = rocket.color;
            this.ctx.lineWidth = 2;
            for (let j = 0; j < rocket.trail.length - 1; j++) {
                const t = rocket.trail[j];
                const next = rocket.trail[j + 1];
                this.ctx.globalAlpha = j / rocket.trail.length;
                this.ctx.moveTo(t.x, t.y);
                this.ctx.lineTo(next.x, next.y);
            }
            this.ctx.stroke();
            this.ctx.globalAlpha = 1;
            
            // Desenhar rocket
            this.ctx.beginPath();
            this.ctx.arc(rocket.x, rocket.y, 3, 0, Math.PI * 2);
            this.ctx.fillStyle = rocket.color;
            this.ctx.fill();
            
            // Brilho
            this.ctx.beginPath();
            this.ctx.arc(rocket.x, rocket.y, 6, 0, Math.PI * 2);
            this.ctx.fillStyle = rocket.color + '40';
            this.ctx.fill();
            
            // Explodir
            if (rocket.y <= rocket.targetY) {
                this.explode(rocket.x, rocket.y, rocket.color);
                this.rockets.splice(i, 1);
            }
        }
        
        // Atualizar e desenhar partículas
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            
            p.vx *= 0.99;
            p.vy += p.gravity;
            p.vy *= 0.99;
            p.x += p.vx;
            p.y += p.vy;
            p.alpha -= p.decay;
            
            if (p.alpha <= 0) {
                this.particles.splice(i, 1);
                continue;
            }
            
            this.ctx.globalAlpha = p.alpha;
            
            if (p.glow) {
                // Brilho especial
                const gradient = this.ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 3);
                gradient.addColorStop(0, p.color);
                gradient.addColorStop(0.5, p.color + '80');
                gradient.addColorStop(1, 'transparent');
                this.ctx.beginPath();
                this.ctx.arc(p.x, p.y, p.size * 3, 0, Math.PI * 2);
                this.ctx.fillStyle = gradient;
                this.ctx.fill();
            }
            
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            this.ctx.fillStyle = p.color;
            this.ctx.fill();
            
            // Brilho da partícula
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size * 2, 0, Math.PI * 2);
            this.ctx.fillStyle = p.color + '30';
            this.ctx.fill();
        }
        
        this.ctx.globalAlpha = 1;
        this.animationId = requestAnimationFrame(() => this.loop());
    }

    clear() {
        this.active = false;
        this.particles = [];
        this.rockets = [];
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
}

// Instância global
window.fireworks = new FireworksEngine();
