import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import "./Intro.css";

export default function Intro() {
  const logoRef = useRef(null);

  useEffect(() => {
    const tl = gsap.timeline({ defaults: { ease: "power4.out" } });

    // Initial fade-in and scale-up with slight bounce
    tl.fromTo(
      logoRef.current,
      { opacity: 0, scale: 0.3, y: -150, rotationX: 45 },
      {
        opacity: 1,
        scale: 1,
        y: 0,
        rotationX: 0,
        duration: 1.2,
        ease: "elastic.out(1, 0.5)",
      }
    )
      // Subtle pulse effect for glow
      .to(
        logoRef.current,
        {
          textShadow:
            "0px 0px 15px rgba(255, 255, 255, 0.8), 0px 0px 30px rgba(37, 99, 235, 0.5)",
          scale: 1.05,
          duration: 1.5,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        },
        "-=0.5"
      )
      // Subtle rotation for depth
      .to(
        logoRef.current,
        {
          rotation: 2,
          duration: 2,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        },
        "-=1.5"
      );

    // Cleanup on unmount
    return () => {
      tl.kill();
    };
  }, []);

  return (
    <div className="intro">
      <h1 ref={logoRef} className="intro-logo">
        SEN KO'TSAN
      </h1>
    </div>
  );
}
