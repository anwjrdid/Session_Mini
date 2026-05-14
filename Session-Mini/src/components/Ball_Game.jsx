// 수정 금지

import { useEffect, useRef } from "react";
import styles from "./styles.module.css";
import { Link } from "react-router-dom";

const Ball_Game = () => {
  const canvasRef = useRef(null);

  const ballsRef = useRef([]);
  const particlesRef = useRef([]);
  const soundsRef = useRef([
    new Audio('sound/op_1.mp3'),
    new Audio('sound/eeeey.mp3'),
    new Audio('sound/inganyeojja.mp3'),
    new Audio('sound/obba-dalrinda.mp3'),
  ]);
  soundsRef.current.forEach(sound => {
    sound.volume = 0.2;
});

  class Ball {
    constructor(x, y, radius, color) {
      this.x = x;
      this.y = y;
      this.radius = radius;
      this.color = color;

      this.vx = (Math.random() - 0.5) * 6;
      this.vy = (Math.random() - 0.5) * 6;
    }

    draw(ctx) {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.fill();
    }

    update(canvas) {
      this.vx *= 0.999;
      this.vy *= 0.999;

      this.x += this.vx;
      this.y += this.vy;

      if (this.x - this.radius < 0) {
        this.x = this.radius;
        this.vx *= -1;
      }

      if (this.x + this.radius > canvas.width) {
        this.x = canvas.width - this.radius;
        this.vx *= -1;
      }

      if (this.y - this.radius < 0) {
        this.y = this.radius;
        this.vy *= -1;
      }

      if (this.y + this.radius > canvas.height) {
        this.y = canvas.height - this.radius;
        this.vy *= -1;
      }
    }
  }

  class Particle {
    constructor(x, y, color) {
      this.x = x;
      this.y = y;
      this.radius = Math.random() * 3 + 1;
      this.color = color;

      this.vx = (Math.random() - 0.5) * 4;
      this.vy = (Math.random() - 0.5) * 4;

      this.life = 60;
    }

    draw(ctx) {
      ctx.globalAlpha = this.life / 60;

      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);

      ctx.fillStyle = this.color;
      ctx.fill();

      ctx.globalAlpha = 1;
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;
      this.life--;
    }
  }

  const resolveCollision = (b1, b2) => {
    const dx = b2.x - b1.x;
    const dy = b2.y - b1.y;

    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < b1.radius + b2.radius) {
      const randomSound =
        soundsRef.current[
          Math.floor(Math.random() * soundsRef.current.length)
        ];

      randomSound.currentTime = 0;
      randomSound.play();
      
      const angle = Math.atan2(dy, dx);
      const overlap = b1.radius + b2.radius - dist;

      const pushX = (Math.cos(angle) * overlap) / 2;
      const pushY = (Math.sin(angle) * overlap) / 2;

      b1.x -= pushX;
      b1.y -= pushY;

      b2.x += pushX;
      b2.y += pushY;

      const ax = Math.cos(angle) * 0.5;
      const ay = Math.sin(angle) * 0.5;

      b1.vx -= ax;
      b1.vy -= ay;

      b2.vx += ax;
      b2.vy += ay;

      for (let i = 0; i < 8; i++) {
        const px = (b1.x + b2.x) / 2;
        const py = (b1.y + b2.y) / 2;

        particlesRef.current.push(
          new Particle(px, py, b1.color)
        );
      }
    }
  };

  const spawnBall = () => {
    const canvas = canvasRef.current;

    const radius = 15 + Math.random() * 15;

    const x =
      Math.random() * (canvas.width - radius * 2) + radius;

    const y =
      Math.random() * (canvas.height - radius * 2) + radius;

    const color = `hsl(${Math.random() * 360}, 70%, 60%)`;

    ballsRef.current.push(
      new Ball(x, y, radius, color)
    );
  };

  const handleClick = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();

    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    ballsRef.current = ballsRef.current.filter((ball) => {
      const dx = ball.x - mx;
      const dy = ball.y - my;

      return Math.sqrt(dx * dx + dy * dy) > ball.radius;
    });
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    resize();

    window.addEventListener("resize", resize);

    let animationId;

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < ballsRef.current.length; i++) {
        const ball = ballsRef.current[i];

        ball.update(canvas);

        for (
          let j = i + 1;
          j < ballsRef.current.length;
          j++
        ) {
          resolveCollision(ball, ballsRef.current[j]);
        }

        ball.draw(ctx);
      }

      particlesRef.current =
        particlesRef.current.filter((p) => p.life > 0);

      for (let p of particlesRef.current) {
        p.update();
        p.draw(ctx);
      }

      animationId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div className={styles.container}>
      <Link to="/" className={styles.homeButton}>
        HOME
      </Link>
      
      <button
        className={styles.spawnBtn}
        onClick={spawnBall}
      >
        공 생성
      </button>

      <canvas
        ref={canvasRef}
        onClick={handleClick}
        className={styles.canvas}
      />
    </div>
  );
};

export default Ball_Game;