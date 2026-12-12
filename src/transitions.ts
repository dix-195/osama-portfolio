import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger)
export function animate() {
  const lenis = new Lenis({
    lerp: 0.105,
    smoothWheel: true,
    anchors: { duration: 1.02 },
    autoRaf: true,
    prevent: (node) => node.hasAttribute('data-native') || Boolean(document.querySelector('dialog[open]')),
  })
  lenis.on('scroll', ScrollTrigger.update)
  const ctx = gsap.context(() => {
    if (window.scrollY < 30) {
      gsap.from('.entry', {
        y: 18,
        opacity: 0.15,
        duration: 0.64,
        stagger: 0.066,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      })
    }
    gsap.to('.hero-copy', {
      yPercent: 13,
      opacity: 0,
      ease: 'none',
      scrollTrigger: { trigger: '.hero', start: '35% top', end: '84% top', scrub: 0.42 },
    })
    gsap.to('.waves', {
      yPercent: 18,
      ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.5 },
    })
    document.querySelectorAll<HTMLElement>('[data-enter]').forEach((el) => {
      const start = el.dataset.enter || 'up'
      gsap.fromTo(
        el,
        {
          opacity: 0.08,
          x: start === 'side' ? (document.dir === 'rtl' ? 25 : -25) : 0,
          y: start === 'side' ? 0 : 32,
        },
        {
          opacity: 1,
          y: 0,
          x: 0,
          duration: 0.86,
          ease: 'power3.out',
          clearProps: 'opacity,transform',
          scrollTrigger: { trigger: el, start: 'top 95%', once: true },
        },
      )
    })
    document.querySelectorAll('.device').forEach((element) => {
      gsap.fromTo(
        element,
        { rotationX: 9, rotationY: element.closest('.reverse') ? 12 : -12, yPercent: 9 },
        {
          rotationX: -1,
          rotationY: 0,
          yPercent: -2,
          ease: 'none',
          scrollTrigger: { trigger: element, start: 'top bottom', end: 'center 40%', scrub: 0.68 },
        },
      )
    })
    gsap.fromTo(
      '.map-shape',
      { rotation: -6, scale: 0.91 },
      {
        rotation: 4,
        scale: 1.12,
        ease: 'none',
        scrollTrigger: { trigger: '#about', start: 'top bottom', end: 'bottom top', scrub: 1 },
      },
    )
    gsap.to('.future-light', {
      scale: 1.4,
      opacity: 0.95,
      scrollTrigger: { trigger: '#ambition', start: 'top 75%', end: 'bottom top', scrub: 0.65 },
    })
    gsap.from('.contact-list a', {
      opacity: 0,
      y: 14,
      duration: 0.57,
      stagger: 0.09,
      clearProps: 'opacity,transform',
      scrollTrigger: { trigger: '.contact-list', start: 'top 98%', once: true },
    })
  })
  const refresh = () => ScrollTrigger.refresh()
  window.addEventListener('load', refresh)
  return () => {
    window.removeEventListener('load', refresh)
    ctx.revert()
    lenis.destroy()
  }
}
