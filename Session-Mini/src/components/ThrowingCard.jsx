import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function ThrowingCard() {
    const [selectedCard, setSelectedCard] = useState(null);
    const [score, setScore] = useState(0);
    const [timeLeft, setTimeLeft] = useState(60);
    const [gameStarted, setGameStarted] = useState(false);
    const [gameOver, setGameOver] = useState(false);
    const [hoveredCard, setHoveredCard] = useState(null); // 마우스 호버 상태 관리
    
    // 현재 중앙에 표시될 거대한 오브젝트 상태
    const [currentObject, setCurrentObject] = useState(null);

    // 게임 시작 후 타이머 설정
    useEffect(() => {
        if (!gameStarted || timeLeft <= 0) {
            if (timeLeft <= 0 && gameStarted) {
                setGameStarted(false);
                setGameOver(true);
            }
            return;
        }

        const timer = setInterval(() => {
            setTimeLeft(prev => prev - 1);
        }, 1000);

        return () => clearInterval(timer);
    }, [timeLeft, gameStarted]);

    // 새로운 랜덤 오브젝트 생성 함수 (나무, 얼음, 돌 중 하나)
    const spawnNextObject = () => {
        const types = ['wood', 'ice', 'stone'];
        const randomType = types[Math.floor(Math.random() * types.length)];
        setCurrentObject(randomType);
    };

    const startGame = () => {
        setGameStarted(true);
        setGameOver(false);
        setScore(0);
        setTimeLeft(60);
        setSelectedCard(null);
        spawnNextObject(); // 게임 시작 시 첫 오브젝트 생성
    };

    const selectCard = (cardType) => {
        if (!gameStarted) return;
        setSelectedCard(cardType);
    };

    // 중앙 오브젝트를 클릭했을 때 실행되는 함수
    const handleObjectClick = () => {
        if (!gameStarted || !selectedCard || !currentObject) return;

        // 올바른 도구를 선택했는지 검증
        const isCorrectTool = 
            (currentObject === 'wood' && selectedCard === 'axe') ||
            (currentObject === 'ice' && selectedCard === 'torch') ||
            (currentObject === 'stone' && selectedCard === 'pickax');

        if (isCorrectTool) {
            setScore(prev => prev + 1); // 점수 1점 추가
            spawnNextObject();         // 맞췄으므로 다음 오브젝트로 변경
        }
    };

    const getObjectEmoji = (type) => {
        const emojis = { wood: '🌳', ice: '🧊', stone: '🪨' };
        return emojis[type];
    };

    const getCardImage = (type) => {
        const images = { 
            axe: '/images/axe.png', 
            pickax: '/images/pickax.png', 
            torch: '/images/torch.png' 
        };
        return images[type];
    };

    // 가독성과 밀착감을 모두 잡은 황금 밸런스 부채꼴 스타일 계산 함수
    const getCardFanStyle = (card, index) => {
        // 도끼(left), 곡괭이(center), 횃불(right) 순서
        const angles = [-14, 0, 14];       // 자연스러운 기울기
        const translatesX = [-18, 0, 18];  // 카드가 벌어지지 않도록 중심부로 당겨줌
        const translatesY = [10, 0, 10];   // 양끝 카드를 내려 둥근 부채꼴 형태 생성

        const isSelected = selectedCard === card;
        const isHovered = hoveredCard === card;

        let rotate = angles[index];
        let translateX = translatesX[index];
        let translateY = translatesY[index];

        // 겹쳐진 상태에서도 카드 선택/호버 시 존재감이 확실하게 위로 슬라이딩
        if (isSelected) {
            translateY -= 50; 
        } else if (isHovered && gameStarted) {
            translateY -= 25; 
        }

        // 레이어 순서(zIndex) 규칙: 중앙 카드가 위로 오고, 호버되거나 선택된 카드가 최종 최상단으로 상승
        let baseZIndex = index === 1 ? 20 : 10;
        if (isHovered && gameStarted) baseZIndex = 40;
        if (isSelected) baseZIndex = 50;

        return {
            transformOrigin: 'bottom center', // 하단을 축으로 부채꼴을 만들어 일체감 증대
            transform: `translateX(${translateX}px) translateY(${translateY}px) rotate(${rotate}deg)`,
            zIndex: baseZIndex,
        };
    };

    return (
        <div style={{
            width: '100%',
            height: '100vh',
            display: 'flex',
            flexDirection: 'column',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            fontFamily: 'Arial, sans-serif',
            overflow: 'hidden'
        }}>
            {/* 상단 정보 */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '20px',
                background: 'rgba(0, 0, 0, 0.3)',
                color: 'white',
                fontSize: '24px',
                fontWeight: 'bold',
                zIndex: 10
            }}>
                <div style={{ background: 'rgba(255, 0, 0, 0.6)', padding: '10px 20px', borderRadius: '10px' }}>
                    ⏱️ 시간: {timeLeft}초
                </div>
                <div style={{ background: 'rgba(0, 128, 255, 0.6)', padding: '10px 20px', borderRadius: '10px' }}>
                    ⭐ 점수: {score}
                </div>
                <Link to="/" style={{
                    background: 'rgba(255, 255, 255, 0.2)',
                    padding: '10px 20px',
                    borderRadius: '10px',
                    textDecoration: 'none',
                    color: 'white',
                    cursor: 'pointer'
                }}>
                    홈으로
                </Link>
            </div>

            {/* 게임 영역 */}
            <div style={{
                flex: 1,
                position: 'relative',
                background: 'rgba(255, 255, 255, 0.05)',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                border: '2px solid rgba(255, 255, 255, 0.1)'
            }}>
                {!gameStarted && !gameOver && (
                    <button
                        onClick={startGame}
                        style={{
                            padding: '20px 60px',
                            fontSize: '32px',
                            fontWeight: 'bold',
                            background: 'rgba(255, 215, 0, 0.9)',
                            border: 'none',
                            borderRadius: '15px',
                            cursor: 'pointer',
                            color: 'black',
                            boxShadow: '0 8px 16px rgba(0, 0, 0, 0.3)',
                            transition: 'all 0.3s',
                            zIndex: 100
                        }}
                    >
                        게임 시작
                    </button>
                )}

                {gameStarted && currentObject && (
                    <div
                        onClick={handleObjectClick}
                        style={{
                            fontSize: '180px', 
                            cursor: selectedCard ? 'pointer' : 'not-allowed',
                            userSelect: 'none',
                            transition: 'transform 0.1s active',
                            animation: 'bounce 2s infinite ease-in-out'
                        }}
                        onMouseDown={(e) => e.target.style.transform = 'scale(0.95)'}
                        onMouseUp={(e) => e.target.style.transform = 'scale(1)'}
                    >
                        {getObjectEmoji(currentObject)}
                    </div>
                )}
            </div>

            {/* 하단 카드 선택 영역 - 황금 밸런스 밀착 덱 */}
            <div style={{
                display: 'flex',
                justifyContent: 'center',
                position: 'relative',
                background: 'rgba(0, 0, 0, 0.4)',
                height: '270px', 
                alignItems: 'flex-end', 
                paddingBottom: '20px',
                boxSizing: 'border-box'
            }}>
                {['axe', 'pickax', 'torch'].map((card, index) => {
                    const fanStyle = getCardFanStyle(card, index);
                    const isSelected = selectedCard === card;

                    return (
                        <button
                            key={card}
                            onClick={() => selectCard(card)}
                            onMouseEnter={() => setHoveredCard(card)}
                            onMouseLeave={() => setHoveredCard(null)}
                            disabled={!gameStarted}
                            style={{
                                background: 'none',      
                                border: 'none',          
                                outline: 'none',
                                padding: 0,
                                // 인식이 훌륭하면서도 쫀득하게 달라붙는 최적의 마이너스 마진 수치
                                margin: '0 -45px',       
                                cursor: gameStarted ? 'pointer' : 'not-allowed',
                                opacity: gameStarted ? 1 : 0.5,
                                transition: 'transform 0.22s ease-out, filter 0.22s ease-out, opacity 0.3s',
                                ...fanStyle,
                                
                                filter: isSelected
                                    ? 'drop-shadow(0px 0px 20px rgba(255, 255, 0, 1))' 
                                    : (hoveredCard === card && gameStarted ? 'drop-shadow(0px 0px 10px rgba(255, 255, 0, 0.6))' : 'none')
                            }}
                        >
                            <img 
                                src={getCardImage(card)} 
                                alt={card}
                                style={{ 
                                    height: '220px',    
                                    width: 'auto',        
                                    objectFit: 'contain',
                                    userSelect: 'none'
                                }}
                            />
                        </button>
                    );
                })}
            </div>

            {/* 게임 오버 팝업 */}
            {gameOver && (
                <div style={{
                    position: 'fixed',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    background: 'rgba(0, 0, 0, 0.95)',
                    color: 'white',
                    padding: '40px',
                    borderRadius: '20px',
                    textAlign: 'center',
                    zIndex: 1000
                }}>
                    <h1 style={{ fontSize: '48px', marginBottom: '20px' }}>게임 끝!</h1>
                    <p style={{ fontSize: '32px', marginBottom: '30px' }}>최종 점수: {score}점</p>
                    <button
                        onClick={startGame}
                        style={{
                            background: '#FFD700',
                            border: 'none',
                            padding: '15px 30px',
                            borderRadius: '10px',
                            cursor: 'pointer',
                            fontSize: '18px',
                            fontWeight: 'bold',
                            color: 'black',
                            marginRight: '10px'
                        }}
                    >
                        다시 시작
                    </button>
                    <Link 
                        to="/"
                        style={{
                            background: 'rgba(255, 255, 255, 0.3)',
                            border: 'none',
                            padding: '15px 30px',
                            borderRadius: '10px',
                            cursor: 'pointer',
                            fontSize: '18px',
                            fontWeight: 'bold',
                            color: 'white',
                            textDecoration: 'none',
                            display: 'inline-block'
                        }}
                    >
                        홈으로
                    </Link>
                </div>
            )}
        </div>
    );
}

export default ThrowingCard;