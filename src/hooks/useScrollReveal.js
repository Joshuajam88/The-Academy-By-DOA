import { useEffect } from 'react';

export default function useScrollReveal() {
    useEffect(() => {
        const selector = '.scroll-reveal, .scroll-reveal-image, .scroll-reveal-card';

        if (!('IntersectionObserver' in window)) {
            document.querySelectorAll(selector).forEach((element) => {
                element.classList.add('is-visible');
            });
            return;
        }

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.08,
            rootMargin: '0px 0px -20px 0px'
        });

        document.querySelectorAll(selector).forEach((element) => {
            const rect = element.getBoundingClientRect();
            if (rect.top < window.innerHeight && rect.bottom >= 0) {
                element.classList.add('is-visible');
            } else {
                observer.observe(element);
            }
        });

        return () => observer.disconnect();
    }, []);
}
