import { Link } from "react-router-dom";

import styles from "./styles.module.css";

function Home() {
    return (
    <nav className={`${styles.nav} ${styles.homePage}`}>

        <h1 className={styles.logo}>
            멋사 세션 1조
        </h1>

        {/* 여기에 저런 방식으로 버튼 연결해주면 됨 */}
        <div className={styles.grid}>
            <Link to="/balling" className={styles.gameButton}>
                <img src="/images/ball.png" alt="ball" />
                <span>Ball</span>
            </Link>

            <Link to="/SoundBtn" className={styles.gameButton}>
                <img src="/images/SoundBtn.png" alt="SoundBtn" />
                <span>SoundBtn</span>
            </Link>
            
            <Link to="/Pocket" className={styles.gameButton}>
                <img src="/images/pocket.png" alt="Pocketball" />
                <span>Pocketmon</span>
            </Link>
            
            <Link to="/Compatibility" className={styles.gameButton}>
                <img src="/images/Compatibility.png" alt="Compatibility" />
                <span>Compatibility</span>
            </Link>
        </div>
    </nav>
    );
}

export default Home;