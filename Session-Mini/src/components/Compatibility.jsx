import { useEffect, useRef, useState } from "react";
import styles from "./styles.module.css";
import { Link } from "react-router-dom";

const Compatibility = () => {
    return (
        <div className={styles.container}>
            <Link to="/" className={styles.homeButton}>
                HOME
            </Link>
        </div>
    )
}

export default Compatibility;

// 이름 궁합 시스템