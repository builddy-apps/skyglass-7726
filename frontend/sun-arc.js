class SunArc {
  constructor() {
    this.svg = document.getElementById('sun-arc');
    this.sunriseLabel = document.getElementById('sunrise-time');
    this.sunsetLabel = document.getElementById('sunset-time');
    
    this.width = 400;
    this.height = 100;
    this.centerX = this.width / 2;
    this.centerY = this.height - 5;
    this.radius = 75;

    this.sunrise = null;
    this.sunset = null;
    this.animationFrame = null;

    this.initSVG();
    this.startAnimation();
  }

  initSVG() {
    this.svg.innerHTML = '';

    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    
    const gradient = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient');
    gradient.id = 'dayGradient';
    gradient.setAttribute('x1', '0%');
    gradient.setAttribute('y1', '0%');
    gradient.setAttribute('x2', '100%');
    gradient.setAttribute('y2', '0%');
    
    const colors = [
      { offset: '0%', color: '#f97316', opacity: '1' },
      { offset: '50%', color: '#fbbf24', opacity: '1' },
      { offset: '100%', color: '#f97316', opacity: '1' }
    ];

    colors.forEach(stop => {
      const el = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
      el.setAttribute('offset', stop.offset);
      el.setAttribute('stop-color', stop.color);
      el.setAttribute('stop-opacity', stop.opacity);
      gradient.appendChild(el);
    });
    defs.appendChild(gradient);

    const filter = document.createElementNS('http://www.w3.org/2000/svg', 'filter');
    filter.id = 'glow';
    filter.setAttribute('x', '-50%');
    filter.setAttribute('y', '-50%');
    filter.setAttribute('width', '200%');
    filter.setAttribute('height', '200%');
    const blur = document.createElementNS('http://www.w3.org/2000/svg', 'feGaussianBlur');
    blur.setAttribute('stdDeviation', '2.5');
    blur.setAttribute('result', 'coloredBlur');
    filter.appendChild(blur);
    const merge = document.createElementNS('http://www.w3.org/2000/svg', 'feMerge');
    merge.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'feMergeNode')).setAttribute('in', 'coloredBlur');
    merge.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'feMergeNode')).setAttribute('in', 'SourceGraphic');
    filter.appendChild(merge);
    defs.appendChild(filter);

    this.svg.appendChild(defs);

    this.trackPath = this.createPath(this.centerX, this.centerY, this.radius, 180, 360, 'rgba(148, 163, 184, 0.2)', 6);
    this.svg.appendChild(this.trackPath);

    const twilightStart = this.createPath(this.centerX, this.centerY, this.radius, 180, 195, 'rgba(251, 191, 36, 0.3)', 6);
    const twilightEnd = this.createPath(this.centerX, this.centerY, this.radius, 345, 360, 'rgba(251, 191, 36, 0.3)', 6);
    this.svg.appendChild(twilightStart);
    this.svg.appendChild(twilightEnd);

    this.progressPath = this.createPath(this.centerX, this.centerY, this.radius, 180, 180, 'url(#dayGradient)', 6);
    this.svg.appendChild(this.progressPath);

    this.sunCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    this.sunCircle.setAttribute('r', '10');
    this.sunCircle.setAttribute('fill', '#fbbf24');
    this.sunCircle.setAttribute('filter', 'url(#glow)');
    this.sunCircle.style.transition = 'cx 0.3s linear, cy 0.3s linear';
    this.svg.appendChild(this.sunCircle);
  }

  createPath(cx, cy, r, startAngle, endAngle, stroke, width) {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', stroke);
    path.setAttribute('stroke-width', width);
    path.setAttribute('stroke-linecap', 'round');
    path.setAttribute('d', this.describeArc(cx, cy, r, startAngle, endAngle));
    return path;
  }

  polarToCartesian(cx, cy, r, angleDeg) {
    const angleRad = angleDeg * Math.PI / 180.0;
    return {
      x: cx + r * Math.cos(angleRad),
      y: cy + r * Math.sin(angleRad)
    };
  }

  describeArc(x, y, r, startAngle, endAngle) {
    const start = this.polarToCartesian(x, y, r, endAngle);
    const end = this.polarToCartesian(x, y, r, startAngle);
    const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
    return ["M", start.x, start.y, "A", r, r, 0, largeArcFlag, 0, end.x, end.y].join(" ");
  }

  update(sunriseISO, sunsetISO) {
    this.sunrise = new Date(sunriseISO);
    this.sunset = new Date(sunsetISO);
    
    const fmt = d => d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    if (this.sunriseLabel) this.sunriseLabel.textContent = fmt(this.sunrise);
    if (this.sunsetLabel) this.sunsetLabel.textContent = fmt(this.sunset);
  }

  startAnimation() {
    const loop = () => {
      this.updateSunPosition();
      this.animationFrame = requestAnimationFrame(loop);
    };
    loop();
  }

  updateSunPosition() {
    if (!this.sunrise || !this.sunset) return;

    const now = new Date();
    const dayDuration = this.sunset - this.sunrise;
    const elapsed = now - this.sunrise;
    let progress = elapsed / dayDuration;

    if (progress < 0) {
      progress = 0;
      this.sunCircle.style.opacity = '0.3';
    } else if (progress > 1) {
      progress = 1;
      this.sunCircle.style.opacity = '0.3';
    } else {
      this.sunCircle.style.opacity = '1';
    }

    const angleDeg = 180 + (progress * 180);
    const coords = this.polarToCartesian(this.centerX, this.centerY, this.radius, angleDeg);

    this.sunCircle.setAttribute('cx', coords.x);
    this.sunCircle.setAttribute('cy', coords.y);
    this.progressPath.setAttribute('d', this.describeArc(this.centerX, this.centerY, this.radius, 180, angleDeg));
  }
}

window.sunArc = new SunArc();