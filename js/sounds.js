/* ============================================
   CAMPO MINADO PRO - SISTEMA DE SONS
   Web Audio API - Sons Sintetizados Profissionais
   ============================================ */

class SoundEngine {
    constructor() {
        this.ctx = null;
        this.enabled = true;
        this.masterGain = null;
        this.initialized = false;
    }

    init() {
        if (this.initialized) return;
        try {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
            this.masterGain = this.ctx.createGain();
            this.masterGain.gain.value = 0.4;
            this.masterGain.connect(this.ctx.destination);
            this.initialized = true;
        } catch (e) {
            console.warn('Web Audio API não suportada');
        }
    }

    ensureContext() {
        if (!this.initialized) this.init();
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    setEnabled(enabled) {
        this.enabled = enabled;
    }

    playTone(frequency, duration, type = 'sine', volume = 0.3) {
        if (!this.enabled || !this.ctx) return;
        this.ensureContext();
        
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        
        osc.type = type;
        osc.frequency.setValueAtTime(frequency, this.ctx.currentTime);
        
        gain.gain.setValueAtTime(volume, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
        
        osc.connect(gain);
        gain.connect(this.masterGain);
        
        osc.start(this.ctx.currentTime);
        osc.stop(this.ctx.currentTime + duration);
    }

    playClick() {
        this.playTone(800, 0.08, 'sine', 0.2);
    }

    playReveal() {
        this.playTone(600, 0.1, 'sine', 0.15);
        setTimeout(() => this.playTone(800, 0.1, 'sine', 0.15), 50);
    }

    playFlag() {
        this.playTone(400, 0.12, 'square', 0.15);
        setTimeout(() => this.playTone(600, 0.1, 'square', 0.15), 80);
    }

    playUnflag() {
        this.playTone(500, 0.1, 'sine', 0.15);
    }

    playExplosion() {
        if (!this.enabled || !this.ctx) return;
        this.ensureContext();
        
        // Ruido de explosão
        const bufferSize = this.ctx.sampleRate * 0.5;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 2);
        }
        
        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;
        
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1000, this.ctx.currentTime);
        filter.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + 0.5);
        
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.5, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.5);
        
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);
        
        noise.start();
        
        // Tremor de baixa frequência
        this.playTone(80, 0.4, 'sawtooth', 0.3);
        this.playTone(60, 0.4, 'square', 0.2);
    }

    playWin() {
        if (!this.enabled || !this.ctx) return;
        this.ensureContext();
        
        const melody = [
            { f: 523, d: 0.15 }, // C5
            { f: 659, d: 0.15 }, // E5
            { f: 784, d: 0.15 }, // G5
            { f: 1047, d: 0.3 } // C6
        ];
        
        melody.forEach((note, i) => {
            setTimeout(() => {
                this.playTone(note.f, note.d, 'sine', 0.25);
            }, i * 150);
        });
        
        // Harmonia extra
        setTimeout(() => this.playTone(523, 0.6, 'triangle', 0.15), 0);
        setTimeout(() => this.playTone(659, 0.6, 'triangle', 0.15), 0);
    }

    playChord() {
        if (!this.enabled || !this.ctx) return;
        this.ensureContext();
        
        // Acorde para revelação em massa
        this.playTone(400, 0.08, 'sine', 0.1);
        this.playTone(500, 0.08, 'sine', 0.1);
        this.playTone(600, 0.08, 'sine', 0.1);
    }

    playHover() {
        this.playTone(200, 0.05, 'sine', 0.05);
    }

    playTick() {
        this.playTone(440, 0.03, 'sine', 0.08);
    }
}

// Instância global
window.soundEngine = new SoundEngine();
