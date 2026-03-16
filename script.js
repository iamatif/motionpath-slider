gsap.registerPlugin(MotionPathPlugin);

      const containers = gsap.utils.toArray(".data_container");
      const step = 0.04;
      let currentIndex = 0;
      let isAnimating = false;

      const contentDesc = document.getElementById("slide-desc");

      function placeOnPath(el, offset) {
        gsap.set(el, {
          motionPath: {
            path: "#my_svg_path path",
            align: "#my_svg_path path",
            // [0.5, 0] = anchor top-center of element to the path
            // so the badge sits ON the line and title grows downward
            alignOrigin: [0.5, 0.2],
            autoRotate: false,
            start: offset,
            end: offset,
          },
        });
      }

      function updateActiveClass(nextIndex) {
        containers.forEach((el, i) => {
          if (i === nextIndex) el.classList.add("active-slide");
          else el.classList.remove("active-slide");
        });
      }

      function setPositions() {
        containers.forEach((el, i) => {
          placeOnPath(el, (i - currentIndex) * step);
        });
        updateActiveClass(currentIndex);
        contentDesc.textContent = containers[currentIndex].dataset.desc;
      }

      function go(direction) {
        if (isAnimating) return;
        const next = currentIndex + direction;
        if (next < 0 || next >= containers.length) return;

        isAnimating = true;
        updateActiveClass(next);

        // Fade description out → swap → fade in
        gsap.to(contentDesc, {
          opacity: 0,
          duration: 0.2,
          ease: "power1.in",
          onComplete: () => {
            contentDesc.textContent = containers[next].dataset.desc;
            gsap.to(contentDesc, {
              opacity: 1,
              duration: 0.45,
              ease: "power1.out",
            });
          },
        });

        // Single proxy tween for smooth frame-by-frame glide
        const prevIndex = currentIndex;
        const proxy = { progress: 0 };

        gsap.to(proxy, {
          progress: 1,
          duration: 0.85,
          ease: "power2.inOut",
          onUpdate() {
            const p = proxy.progress;
            containers.forEach((el, i) => {
              const fromOffset = (i - prevIndex) * step;
              const toOffset = (i - next) * step;
              const liveOffset = fromOffset + (toOffset - fromOffset) * p;
              placeOnPath(el, liveOffset);
            });
          },
          onComplete() {
            currentIndex = next;
            isAnimating = false;
          },
        });
      }

      setPositions();

      document
        .getElementById("arrow-right")
        .addEventListener("click", () => go(1));
      document
        .getElementById("arrow-left")
        .addEventListener("click", () => go(-1));
