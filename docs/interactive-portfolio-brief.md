# Fully Animated and Interactive Portfolio

## Authorization and creative freedom

> I give you full access to the project and full freedom to use whatever skills, frameworks, libraries, repositories, design tools, plugins, and workflows you need to build the best result. You can inspect and edit the project, install dependencies, create original assets, prototype ideas, and choose the implementation. Make routine decisions yourself and carry the work through testing.

Choose tools by task. Use the existing code for routine fixes and verify the result directly. Stitch is optional for visual exploration, and Impeccable is optional for design review. For larger motion work, use the tools in the toolkit that fit the interaction. Use sanitized briefs and synthetic content with external design tools. Preserve private material and follow the existing restrictions on paid plans and quotas.

## Goal

Build a professional portfolio with original art direction, custom animation, and interactions that respond to scroll, touch, pointer, keyboard, and application state where appropriate. Make the work easy to discover and give the visitor something meaningful to explore. Derive visual ideas from the featured projects, using their imagery, subject matter, and materials to guide the palette, typography, and motion.

## Build the experience

| Area | Interaction | Implementation direction |
| --- | --- | --- |
| Hero | Visitors rotate an original 3D object, select a surface, preview the associated project, and open the case study. | Model and animate in Blender. Export a GLB and render with React Three Fiber and Drei. Provide visible project controls and a static image fallback. |
| Navigation | The menu responds to open, close, and selection, with clear focus and an active section indicator. | Use the existing Framer Motion dependency for enter and exit transitions and CSS for simple feedback. |
| Project gallery | Visitors explore featured work and see the selected cover and title carry into the case study where feasible. | Use Motion for gallery and layout changes. Prototype a shared-element route transition with the actual Next.js navigation before extending it across the site. |
| Case studies | Visitors scrub through a process, compare a before and after, or interact with a diagram or small product demo. | Use native controls or Motion for direct manipulation. Add GSAP ScrollTrigger for sections that need tightly coordinated scroll timelines. |
| Contact and feedback | Submission states are clear and responsive. An original illustration can react to success if it fits the design. | Use CSS or Motion for functional feedback. Use Rive for an illustration with its own animation states. |

## Toolkit

The existing web app uses Next.js, React, Tailwind CSS, and Framer Motion. Choose additional dependencies according to the effect being built.

| Need | Tool and reference |
| --- | --- |
| Design proposals and critique | **Google Stitch** for a focused proposal and **Impeccable** for hierarchy, typography, spacing, accessibility, and states. [Stitch](https://stitch.google.com/) · [Impeccable](https://impeccable.style/) |
| References from shipped products | **Mobbin** for interaction and layout references. [Mobbin](https://mobbin.com/) |
| Accessible, custom-styled controls | **React Aria** for menus, dialogs, tabs, and other interaction primitives. [React Aria](https://react-aria.adobe.com/getting-started.html) |
| UI transitions and gestures | **Motion for React** for springs, drag, layout changes, and enter and exit states. Use **CSS transitions and keyframes** for simple feedback. [Motion](https://motion.dev/docs/react) |
| Browser-managed view changes | **View Transition API** for animated page or UI transitions where supported. [MDN](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API) |
| Choreographed scroll and text | **GSAP + ScrollTrigger** for pinned, scrubbed, and sequenced animation. [ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) |
| Custom 3D assets and browser scenes | **Blender + Three.js + React Three Fiber + Drei** for modeling, rigging, lighting, cameras, GLB loading, and interaction. [Blender export extension](https://extensions.blender.org/add-ons/br3f/) · [R3F](https://r3f.docs.pmnd.rs/getting-started/introduction) · [Drei](https://github.com/pmndrs/drei) |
| Visually authored interactive 3D | **Spline** for rapidly prototyping a scene with events and actions. [Spline](https://docs.spline.design/) |
| Keyframed browser cinematics | **Theatre.js** for authoring precise camera paths and object animation. [Theatre.js repository](https://github.com/theatre-js/theatre) |
| Reactive 2D characters and illustrations | **Rive** for animation states driven by app data and user input. [Rive state machines](https://rive.app/docs/editor/state-machine/state-machine) |
| Exported vector motion graphics | **dotLottie** for playback and optional state machines. [dotLottie](https://docs.lottiefiles.com/en/runtimes/distributions/js/v0.x/state-machines) |
| Physics | **React Three Rapier** for collisions, joints, and rigid bodies in a 3D scene. [Repository](https://github.com/pmndrs/react-three-rapier) |
| Interactive 2D canvas | **PixiJS** for sprites, particles, and game-like effects. [PixiJS](https://pixijs.com/) |
| Native app motion if the project expands | **Reanimated** for React Native gestures and transitions. [Reanimated](https://docs.swmansion.com/react-native-reanimated/) |

Study timing, easing, and spring behavior with [Animations.dev](https://animations.dev/). Use [Three.js examples](https://threejs.org/examples/) and [GSAP demos](https://demos.gsap.com/) to explore techniques and apply them to original assets. For character animation, practice idle, active, success, and return transitions. For 3D, learn rigging, clip blending, lighting, camera movement, and asset optimization.

## Implementation order

1. Inspect the existing portfolio and identify the strongest featured projects. Use the project’s existing design direction and consult design tools when they help resolve an open design question.
2. Build one end-to-end interaction. Rotate the hero, select a project, show its preview, open the case study, then return to the gallery. Verify it with pointer, touch, and keyboard.
3. Extend the motion system to navigation, gallery, and case studies. Define shared timing and easing for related interactions. Let frequently repeated actions finish quickly and keep longer sequences tied to exploration or storytelling.
4. Add optional specialist effects after the main experience works. Use physics for meaningful manipulation, a camera timeline for a deliberate reveal, and reactive 2D animation where a character fits the brand.
5. Run the existing build and relevant checks. Verify the experience in the browser at desktop and mobile widths, including iOS Safari and a real phone when available.

## Definition of done

- Visitors can read the headline and open every featured project while the 3D scene loads or when it cannot render. The page shows an original static poster during that time.
- Every essential interaction works with touch and keyboard. Focus remains visible and predictable through menus, project transitions, and dialogs.
- Reduced-motion preferences provide a static or simplified experience with equivalent controls and outcomes.
- The hero loads separately from essential content. Decorative rendering pauses when offscreen where practical. Profile the result and optimize textures, geometry, and expensive effects based on observed performance. [Web animation performance guide](https://web.dev/articles/animations-guide)
- Scroll, drag, browser navigation, reloads, and direct case-study links behave predictably. The rendered result matches the project's approved design direction.
