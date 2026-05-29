import { useEffect, useRef, useState } from "react";
import styles from "./styles.module.css";

const Ball_Game = ({ onWin }) => {
  const canvasRef = useRef(null);
  const ballsRef = useRef([]);
  const [poppedCount, setPoppedCount] = useState(0);

  const spawnBall = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const radius = 20;
    const x = Math.random() * (canvas.width - 40) + 20;
    const y = Math.random() * (canvas.height - 40) + 20;
    const color = `hsl(${Math.random() * 360}, 80%, 60%)`;
    
    ballsRef.current.push({ x, y, radius, color, vx: (Math.random()-0.5)*6, vy: (Math.random()-0.5)*6 });
  };

  const handleClick = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    const initialCount = ballsRef.current.length;
    ballsRef.current = ballsRef.current.filter((ball) => {
      const dx = ball.x - mx;
      const dy = ball.y - my;
      return Math.sqrt(dx * dx + dy * dy) > ball.radius;
    });

    const popped = initialCount - ballsRef.current.length;
    if (popped > 0) {
      setPoppedCount((prev) => {
        const next = prev + popped;
        const earnedLogs = Math.floor(next / 10) - Math.floor(prev / 10);
        if (earnedLogs > 0) {
          onWin?.(earnedLogs);
        }
        return next;
      });
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let animationId;

    const resize = () => {
      canvas.width = canvas.parentElement.clientWidth;
      canvas.height = 400;
    };
    resize();

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ballsRef.current.forEach(ball => {
         ball.x += ball.vx;
         ball.y += ball.vy;
         if(ball.x - ball.radius < 0 || ball.x + ball.radius > canvas.width) ball.vx *= -1;
         if(ball.y - ball.radius < 0 || ball.y + ball.radius > canvas.height) ball.vy *= -1;
         
         ctx.beginPath();
         ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI*2);
         ctx.fillStyle = ball.color;
         ctx.fill();
      });
      animationId = requestAnimationFrame(animate);
    };
    animate();
    return () => cancelAnimationFrame(animationId);
  }, []);

  const earnedLogCount = Math.floor(poppedCount / 10);
  const nextRewardProgress = poppedCount % 10;

  return (
    <div style={{ textAlign: "center" }}>
      <h3>CatchBall 훈련장</h3>
      <p>팅겨다니는 에너지 공을 마우스로 클릭해 없애면 10개당 통나무 장작을 1개씩 획득합니다!</p>
      <div className={styles.typingStats}>
        <span>없앤 공: {poppedCount}개</span>
        <span style={{ marginLeft: "16px" }}>획득 통나무: {earnedLogCount}개</span>
        <span style={{ marginLeft: "16px" }}>다음 보상까지: {10 - nextRewardProgress}개</span>
      </div>
      <button className={styles.modalCloseBtn} style={{ background: '#22c55e', margin: '10px' }} onClick={spawnBall}>
        에너지 공 생성
      </button>
      <canvas ref={canvasRef} onClick={handleClick} style={{ background: '#0f172a', display: 'block', margin: '0 auto', borderRadius: '12px' }} />
    </div>
  );
};

export default Ball_Game;
