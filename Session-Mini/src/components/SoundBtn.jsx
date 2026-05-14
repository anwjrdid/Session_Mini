import { useEffect, useRef, useState } from "react";
import styles from "./styles.module.css";
import { Link } from "react-router-dom";

const SoundBtn = () => {
    const audioRef1 = useRef(new Audio('sound/67.mp3'));
    const audioRef2 = useRef(new Audio('sound/eeeey.mp3'));
    const audioRef3 = useRef(new Audio('sound/huh.mp3'));

    const audioRef4 = useRef(new Audio('sound/inganyeojja.mp3'));
    const audioRef5 = useRef(new Audio('sound/missionfail.mp3'));
    const audioRef6 = useRef(new Audio('sound/obba-dalrinda.mp3'));
    
    const audioRef7 = useRef(new Audio('sound/op_1.mp3'));
    const audioRef8 = useRef(new Audio('sound/ponheobeu.mp3'));
    const audioRef9 = useRef(new Audio('sound/subway.mp3'));

    
    const playSound1 = () => {
    const audio = audioRef7.current;

    // 1. 소스가 비어있는지 체크
    if (!audio.src) return;

    // 2. 강제로 다시 로드 (이게 핵심입니다)
    audio.load(); 

    audio.pause();
    audio.currentTime = 0;

    // 3. 재생
    audio.play().catch(error => {
        console.error("재생 중 오류 발생:", error);
    });
};

    return (
    <>    
        <div className={styles.container}>
            <Link to="/" className={styles.homeButton}>
                HOME
            </Link>
        </div>

        <button
            className={styles.spawnBtn}
            onClick={playSound1}
        >
            클릭하면 소리가 납니다
        </button>
    </>
    )
}
export default SoundBtn;