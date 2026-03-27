<template>
  <div class="ripple-container">
    <div class="cursor" ref="cursor"></div>
    <canvas ref="rippleCanvas" class="ripple-canvas"></canvas>
  </div>
</template>

<script>
import { ref, onMounted, onUnmounted, watch } from 'vue'

export default {
  name: 'CursorEffect',
  props: {
    theme: {
      type: String,
      default: 'light'
    }
  },
  setup(props) {
    const cursor = ref(null)
    const rippleCanvas = ref(null)
    let ctx = null
    let effects = []
    let animationId = null

    // 水波纹类（浅色模式）
    class Ripple {
      constructor(x, y) {
        this.x = x
        this.y = y
        this.radius = 0
        this.maxRadius = Math.random() * 50 + 80
        this.speed = 3 + Math.random() * 2
        this.alpha = 1
        this.decay = 0.015 + Math.random() * 0.01
        this.hue = Math.random() * 40 + 330
        this.lineWidth = 3
      }

      update() {
        this.radius += this.speed
        this.alpha -= this.decay
        this.speed *= 0.98
        this.lineWidth *= 0.99
      }

      draw(context) {
        context.save()
        context.beginPath()
        context.arc(this.x, this.y, this.radius, 0, Math.PI * 2)

        const gradient = context.createRadialGradient(
          this.x, this.y, 0,
          this.x, this.y, this.radius
        )
        gradient.addColorStop(0, `hsla(${this.hue}, 80%, 70%, ${this.alpha * 0.8})`)
        gradient.addColorStop(0.5, `hsla(${this.hue}, 70%, 60%, ${this.alpha * 0.4})`)
        gradient.addColorStop(1, `hsla(${this.hue}, 80%, 70%, 0)`)

        context.strokeStyle = gradient
        context.lineWidth = this.lineWidth
        context.stroke()
        context.restore()
      }

      isAlive() {
        return this.alpha > 0
      }
    }

    // 几何图形类（深色模式）
    class GeometricShape {
      constructor(x, y) {
        this.x = x
        this.y = y
        this.size = 0
        this.maxSize = Math.random() * 30 + 50
        this.rotation = 0
        this.rotationSpeed = 0.05
        this.alpha = 1
        this.decay = 0.015
        this.sides = 3 // 三角形
        this.hue = 210 // 蓝色
        this.lineWidth = 2
      }

      update() {
        this.size += (this.maxSize - this.size) * 0.1
        this.rotation += this.rotationSpeed
        this.alpha -= this.decay
      }

      draw(context) {
        context.save()
        context.translate(this.x, this.y)
        context.rotate(this.rotation)

        context.beginPath()
        for (let i = 0; i < this.sides; i++) {
          const angle = (i / this.sides) * Math.PI * 2 - Math.PI / 2
          const px = Math.cos(angle) * this.size
          const py = Math.sin(angle) * this.size
          if (i === 0) {
            context.moveTo(px, py)
          } else {
            context.lineTo(px, py)
          }
        }
        context.closePath()

        context.strokeStyle = `hsla(${this.hue}, 70%, 70%, ${this.alpha})`
        context.lineWidth = this.lineWidth
        context.stroke()

        context.restore()
      }

      isAlive() {
        return this.alpha > 0
      }
    }

    const initCanvas = () => {
      if (rippleCanvas.value) {
        rippleCanvas.value.width = window.innerWidth
        rippleCanvas.value.height = window.innerHeight
        ctx = rippleCanvas.value.getContext('2d')
      }
    }

    const handleMouseMove = (e) => {
      if (cursor.value) {
        cursor.value.style.left = e.clientX + 'px'
        cursor.value.style.top = e.clientY + 'px'
      }
    }

    const createEffect = (x, y) => {
      if (props.theme === 'dark') {
        // 深色模式：创建简单的几何图形
        const shape = new GeometricShape(x, y)
        effects.push(shape)
      } else {
        // 浅色模式：创建水波纹
        const ripple = new Ripple(x, y)
        effects.push(ripple)

        setTimeout(() => {
          const echoRipple = new Ripple(x, y)
          echoRipple.maxRadius *= 0.6
          echoRipple.speed *= 0.8
          effects.push(echoRipple)
        }, 100)

        setTimeout(() => {
          const echoRipple2 = new Ripple(x, y)
          echoRipple2.maxRadius *= 0.3
          echoRipple2.speed *= 0.6
          effects.push(echoRipple2)
        }, 200)
      }
    }

    const handleMouseDown = (e) => {
      if (cursor.value) {
        cursor.value.classList.add('active')
      }
      createEffect(e.clientX, e.clientY)
    }

    const handleMouseUp = () => {
      if (cursor.value) {
        cursor.value.classList.remove('active')
      }
    }

    const animate = () => {
      if (!ctx) return

      ctx.clearRect(0, 0, rippleCanvas.value.width, rippleCanvas.value.height)

      effects = effects.filter(effect => effect.isAlive())

      effects.forEach(effect => {
        effect.update()
        effect.draw(ctx)
      })

      animationId = requestAnimationFrame(animate)
    }

    const handleResize = () => {
      initCanvas()
    }

    onMounted(() => {
      initCanvas()
      document.addEventListener('mousemove', handleMouseMove)
      document.addEventListener('mousedown', handleMouseDown)
      document.addEventListener('mouseup', handleMouseUp)
      window.addEventListener('resize', handleResize)
      animationId = requestAnimationFrame(animate)
    })

    onUnmounted(() => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mousedown', handleMouseDown)
      document.removeEventListener('mouseup', handleMouseUp)
      window.removeEventListener('resize', handleResize)
      if (animationId) {
        cancelAnimationFrame(animationId)
      }
    })

    return {
      cursor,
      rippleCanvas
    }
  }
}
</script>

<style scoped>
.ripple-container {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 9999;
}

.cursor {
  position: fixed;
  width: 12px;
  height: 12px;
  background: linear-gradient(135deg, #ffb6c1, #d4ebff);
  border-radius: 50%;
  pointer-events: none;
  transform: translate(-50%, -50%);
  transition: width 0.2s, height 0.2s, background 0.2s, box-shadow 0.2s;
  box-shadow: 0 0 15px rgba(255, 182, 193, 0.6);
  z-index: 10000;
}

.cursor.active {
  width: 24px;
  height: 24px;
  background: linear-gradient(135deg, #ff9eb5, #b0d4ff);
  box-shadow: 0 0 30px rgba(255, 182, 193, 1);
  animation: cursorPulse 0.3s ease-out;
}

@keyframes cursorPulse {
  0% {
    transform: translate(-50%, -50%) scale(1);
  }
  50% {
    transform: translate(-50%, -50%) scale(1.3);
  }
  100% {
    transform: translate(-50%, -50%) scale(1);
  }
}

.ripple-canvas {
  position: fixed;
  top: 0;
  left: 0;
  pointer-events: none;
  z-index: 9998;
}

/* 仅在非触摸设备上显示 */
@media (hover: none) {
  .cursor,
  .ripple-canvas {
    display: none;
  }
}

@media (max-width: 768px) {
  .cursor,
  .ripple-canvas {
    display: none;
  }
}
</style>

<style>
/* 深色模式鼠标样式 - 全局样式以穿透 scoped */
#app.theme-dark .cursor {
  background: linear-gradient(135deg, #a8d4ff, #c9a8ff) !important;
  box-shadow: 0 0 15px rgba(150, 180, 255, 0.6) !important;
}

#app.theme-dark .cursor.active {
  background: linear-gradient(135deg, #80c4ff, #b080ff) !important;
  box-shadow: 0 0 30px rgba(150, 180, 255, 1) !important;
}
</style>
