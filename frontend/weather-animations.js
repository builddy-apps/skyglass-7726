class WeatherAnimation {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext('2d');
    this.resize();
    this.currentWeather = null;
    this.particles = { rain: [], snow: [], clouds: [], sunrays: [] };
    this.animationId = null;
    this.alpha = 0;
    this.targetAlpha = 1;
    this.lastWeatherType = null;
    this.thunderFlash = { active: false, alpha: 0, timer: 0 };
    
    window.addEventListener('resize', () => this.resize());
    this.start();
  }

  resize() {
    this.canvas.width = this.canvas.offsetWidth * 2;
    this.canvas.height = this.canvas.offsetHeight * 2;
    this.ctx.scale(2, 2);
  }

  setWeather(code) {
    this.currentWeather = code;
    const weatherType = this.getWeatherType(code);
    
    if (this.lastWeatherType !== weatherType) {
      this.alpha = 0;
      this.targetAlpha = 1;
      this.lastWeatherType = weatherType;
      this.particles.rain = [];
      this.particles.snow = [];
      this.particles.clouds = [];
      this.particles.sunrays = [];
      
      if (weatherType === 'rain' || weatherType === 'thunder') this.initRain();
      if (weatherType === 'snow') this.initSnow();
      if (weatherType.includes('cloud')) this.initClouds();
      if (weatherType === 'clear') this.initSun();
    }
  }

  getWeatherType(code) {
    if (code >= 95) return 'thunder';
    if (code >= 71) return 'snow';
    if (code >= 61 || code >= 80) return 'rain';
    if (code >= 1 && code <= 3) return 'clouds';
    return 'clear';
  }

  start() {
    const animate = () => {
      this.update();
      this.draw();
      this.animationId = requestAnimationFrame(animate);
    };
    animate();
  }

  initRain() {
    const count = 150;
    for (let i = 0; i < count; i++) {
      this.particles.rain.push({
        x: Math.random() * this.canvas.offsetWidth,
        y: Math.random() * this.canvas.offsetHeight,
        length: 15 + Math.random() * 10,
        speed: 15 + Math.random() * 5,
        splash: false,
        splashAlpha: 0
      });
    }
  }

  initSnow() {
    const count = 100;
    for (let i = 0; i < count; i++) {
      this.particles.snow.push({
        x: Math.random() * this.canvas.offsetWidth,
        y: Math.random() * this.canvas.offsetHeight,
        radius: 1 + Math.random() * 3,
        speed: 1 + Math.random() * 2,
        opacity: 0.4 + Math.random() * 0.6,
        drift: Math.random() * Math.PI * 2
      });
    }
  }

  initClouds() {
    const count = 6;
    for (let i = 0; i < count; i++) {
      this.particles.clouds.push({
        x: Math.random() * this.canvas.offsetWidth,
        y: 20 + Math.random() * 60,
        width: 80 + Math.random() * 60,
        speed: 0.2 + Math.random() * 0.3,
        opacity: 0.6 + Math.random() * 0.3
      });
    }
  }

  initSun() {
    for (let i = 0; i < 12; i++) {
      this.particles.sunrays.push({
        angle: (i / 12) * Math.PI * 2,
        length: 40 + Math.random() * 20,
        width: 2 + Math.random() * 3
      });
    }
  }

  update() {
    this.alpha += (this.targetAlpha - this.alpha) * 0.05;
    
    this.particles.rain.forEach(p => {
      p.y += p.speed;
      p.x += p.speed * 0.1;
      if (p.y > this.canvas.offsetHeight + 10) {
        p.y = -20;
        p.x = Math.random() * this.canvas.offsetWidth;
      }
    });

    this.particles.snow.forEach(p => {
      p.y += p.speed;
      p.drift += 0.02;
      p.x += Math.sin(p.drift) * 0.5;
      if (p.y > this.canvas.offsetHeight + 10) {
        p.y = -10;
        p.x = Math.random() * this.canvas.offsetWidth;
      }
    });

    this.particles.clouds.forEach(p => {
      p.x += p.speed;
      if (p.x > this.canvas.offsetWidth + p.width) p.x = -p.width;
    });

    if (this.thunderFlash.active) {
      this.thunderFlash.timer--;
      if (this.thunderFlash.timer <= 0) {
        this.thunderFlash.active = false;
        this.thunderFlash.alpha = 0;
      }
    }
  }

  triggerThunder() {
    this.thunderFlash.active = true;
    this.thunderFlash.alpha = 0.8;
    this.thunderFlash.timer = 8 + Math.random() * 8;
  }

  draw() {
    const w = this.canvas.offsetWidth;
    const h = this.canvas.offsetHeight;
    
    this.ctx.clearRect(0, 0, w, h);
    
    if (!this.lastWeatherType) return;

    this.ctx.save();
    this.ctx.globalAlpha = this.alpha;

    const weatherType = this.lastWeatherType;

    if (weatherType === 'clear') this.drawClear(w, h);
    else if (weatherType === 'clouds') this.drawClouds(w, h);
    else if (weatherType === 'rain') this.drawRain(w, h);
    else if (weatherType === 'snow') this.drawSnow(w, h);
    else if (weatherType === 'thunder') this.drawThunder(w, h);

    this.ctx.restore();
  }

  drawClear(w, h) {
    const gradient = this.ctx.createLinearGradient(0, 0, 0, h);
    gradient.addColorStop(0, '#38bdf8');
    gradient.addColorStop(1, '#0ea5e9');
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, w, h);

    const sunX = w * 0.75, sunY = h * 0.3;
    const time = Date.now() * 0.001;

    this.particles.sunrays.forEach(ray => {
      const pulse = Math.sin(time * 2 + ray.angle) * 0.2 + 1;
      this.ctx.save();
      this.ctx.translate(sunX, sunY);
      this.ctx.rotate(ray.angle + time * 0.1);
      this.ctx.beginPath();
      this.ctx.moveTo(0, 0);
      this.ctx.lineTo(ray.length * pulse, 0);
      this.ctx.strokeStyle = 'rgba(251, 191, 36, 0.3)';
      this.ctx.lineWidth = ray.width;
      this.ctx.stroke();
      this.ctx.restore();
    });

    const sunGrad = this.ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, 50);
    sunGrad.addColorStop(0, '#fef3c7');
    sunGrad.addColorStop(0.5, '#fcd34d');
    sunGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
    this.ctx.beginPath();
    this.ctx.arc(sunX, sunY, 50, 0, Math.PI * 2);
    this.ctx.fillStyle = sunGrad;
    this.ctx.fill();
  }

  drawClouds(w, h) {
    const gradient = this.ctx.createLinearGradient(0, 0, 0, h);
    gradient.addColorStop(0, '#94a3b8');
    gradient.addColorStop(1, '#64748b');
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, w, h);

    this.particles.clouds.forEach(cloud => {
      this.ctx.beginPath();
      this.ctx.ellipse(cloud.x, cloud.y, cloud.width, cloud.width * 0.5, 0, 0, Math.PI * 2);
      this.ctx.fillStyle = `rgba(255, 255, 255, ${cloud.opacity})`;
      this.ctx.fill();
      this.ctx.beginPath();
      this.ctx.ellipse(cloud.x - cloud.width * 0.4, cloud.y + 10, cloud.width * 0.6, cloud.width * 0.35, 0, 0, Math.PI * 2);
      this.ctx.fill();
    });
  }

  drawRain(w, h) {
    const gradient = this.ctx.createLinearGradient(0, 0, 0, h);
    gradient.addColorStop(0, '#475569');
    gradient.addColorStop(1, '#334155');
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, w, h);

    this.ctx.strokeStyle = 'rgba(148, 163, 184, 0.6)';
    this.ctx.lineWidth = 1.5;
    
    this.particles.rain.forEach(drop => {
      this.ctx.beginPath();
      this.ctx.moveTo(drop.x, drop.y);
      this.ctx.lineTo(drop.x - 3, drop.y + drop.length);
      this.ctx.stroke();
    });
  }

  drawSnow(w, h) {
    const gradient = this.ctx.createLinearGradient(0, 0, 0, h);
    gradient.addColorStop(0, '#64748b');
    gradient.addColorStop(1, '#475569');
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, w, h);

    this.particles.snow.forEach(flake => {
      this.ctx.beginPath();
      this.ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
      this.ctx.fillStyle = `rgba(255, 255, 255, ${flake.opacity})`;
      this.ctx.fill();
    });
  }

  drawThunder(w, h) {
    const gradient = this.ctx.createLinearGradient(0, 0, 0, h);
    gradient.addColorStop(0, '#1e293b');
    gradient.addColorStop(1, '#0f172a');
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, w, h);

    this.ctx.strokeStyle = 'rgba(148, 163, 184, 0.6)';
    this.ctx.lineWidth = 1.5;
    this.particles.rain.forEach(drop => {
      this.ctx.beginPath();
      this.ctx.moveTo(drop.x, drop.y);
      this.ctx.lineTo(drop.x - 3, drop.y + drop.length);
      this.ctx.stroke();
    });

    if (this.thunderFlash.active && this.thunderFlash.alpha > 0) {
      this.ctx.fillStyle = `rgba(255, 255, 255, ${this.thunderFlash.alpha})`;
      this.ctx.fillRect(0, 0, w, h);
      if (Math.random() > 0.5) {
        this.ctx.fillStyle = `rgba(250, 204, 21, ${this.thunderFlash.alpha * 0.5})`;
        this.ctx.fillRect(0, 0, w, h);
      }
    }
  }
}

const weatherAnim = new WeatherAnimation('weather-canvas');