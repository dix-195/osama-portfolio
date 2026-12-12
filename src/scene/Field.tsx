import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float } from '@react-three/drei/core/Float.js'
import { AdditiveBlending, Color, Group, Points, type PointLight, type ShaderMaterial, Vector2 } from 'three'
import type { Movement } from './ledger'

type Props = { m: Movement; active: boolean }
function Field({ m }: { m: Movement }) {
  const cloud = useRef<Points>(null!)
  const orbit = useRef<Group>(null!)
  const keyLight = useRef<PointLight>(null!)
  const count = 440
  const [coords, uniforms] = useMemo(() => {
    const coords = new Float32Array(count * 3)
    for (let j = 0; j < count; j++) {
      const a = j * 2.39996,
        d = 1 + 2.06 * (1 + Math.sin(j * 187.24))
      coords.set([Math.cos(a) * d, Math.sin(a) * d, Math.sin(j * 1320) * 1.9], j * 3)
    }
    return [
      coords,
      { t: { value: 0 }, focus: { value: new Vector2() }, color: { value: new Color('#5dabff') } },
    ] as const
  }, [])
  useFrame(({ camera, clock }) => {
    const t = clock.elapsedTime
    cloud.current.rotation.set(m.y * 0.4, m.x * 0.38 + m.turn * 0.4, t * 0.015)
    orbit.current.rotation.z = 0.21 + m.lift * 0.4 + Math.sin(t * 0.36) * 0.08
    const material = cloud.current.material as ShaderMaterial
    material.uniforms.t.value = t
    material.uniforms.focus.value.set(m.x, -m.y)
    keyLight.current.position.set(m.x * 5, 2.5 - m.y * 3.7, 3.4)
    camera.position.z = 7.35 - m.progress * 1.45
  })
  return (
    <>
      <points ref={cloud} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[coords, 3]} />
        </bufferGeometry>
        <shaderMaterial
          transparent
          blending={AdditiveBlending}
          depthWrite={false}
          uniforms={uniforms}
          vertexShader={`
          uniform float t;uniform vec2 focus;varying float intensity;
          void main(){
            vec3 p=position;
            p.y+=.095*sin(t*.62+position.z*11.);
            vec2 dv=p.xy-focus*3.5;
            float d=length(dv);
            p.xy+=.19*dv*exp(-d*d*.62);
            vec4 mv=modelViewMatrix*vec4(p,1.);
            gl_Position=projectionMatrix*mv;
            intensity=(.55+.4*sin(p.x*56.+t*.7))*(.28+.47*exp(-d));
            gl_PointSize=(2.+intensity*9.)*6./-mv.z;
          }`}
          fragmentShader={`
          varying float intensity;uniform vec3 color;
          void main(){float s=length(gl_PointCoord-.5)*2.;
            gl_FragColor=vec4(color, pow(max(1.-s,0.),1.65)*intensity);
            #include <colorspace_fragment>
          }`}
        />
      </points>
      <hemisphereLight color="#d8edff" groundColor="#1248ef" intensity={1.45} />
      <pointLight ref={keyLight} color="#b5edff" intensity={78} distance={11} />
      <directionalLight position={[-4, -2, 3]} intensity={2.8} color="#2f90ff" />
      <Float speed={0.7} rotationIntensity={0.55} floatIntensity={0.4}>
        <group ref={orbit}>
          {[0, 1].map((i) => (
            <mesh key={i} rotation={[1.06 + i * 0.22, -0.11 - i * 0.14, 0]} scale={[1, 0.92, 1]}>
              <torusGeometry args={[3.1 + i * 0.31, 0.004, 5, 160]} />
              <meshBasicMaterial
                color="#438cff"
                transparent
                opacity={0.26 - i * 0.11}
                depthWrite={false}
                blending={AdditiveBlending}
              />
            </mesh>
          ))}
          {[-2.75, -0.2, 2.8, 1].map((a, i) => (
            <group key={'node' + i} rotation={[1.06 + (i % 2) * 0.22, -0.11 - (i % 2) * 0.14, 0]}>
              <mesh
                position={[
                  Math.cos(a) * (3.1 + (i % 2) * 0.31),
                  Math.sin(a) * 0.92 * (3.1 + (i % 2) * 0.31),
                  0,
                ]}
                rotation={[a, 0.5, a * 0.7]}
              >
                <octahedronGeometry args={[i % 2 ? 0.068 : 0.092]} />
                <meshStandardMaterial
                  color="#a9ceff"
                  emissive="#0c3075"
                  metalness={0.56}
                  roughness={0.22}
                  flatShading
                />
              </mesh>
            </group>
          ))}
        </group>
      </Float>
    </>
  )
}
export default function AtmosphericField({ m, active }: Props) {
  return (
    <Canvas
      gl={{ alpha: true, antialias: false, powerPreference: 'low-power' }}
      dpr={[1, 1.35]}
      camera={{ fov: 50, position: [0, 0, 7.35] }}
      frameloop={active ? 'always' : 'never'}
    >
      <Field m={m} />
    </Canvas>
  )
}
