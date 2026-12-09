import * as THREE from 'three';

/**
 * Extra lines run for every spot light inside a material's light loop, right after the light is read
 * (`directLight` is in scope, `UNROLLED_LOOP_INDEX` is the light's index). Several features add lines to the
 * same material (night headlights dimmed on car bodies, the garage sun tamed on cars), so they all go through
 * this one patch: two separate patches would each replace the light chunk and the second would find nothing.
 */
const SPOT_LINE = 'getSpotLightInfo( spotLight, geometryPosition, directLight );';
const DIR_LINE = 'getDirectionalLightInfo( directionalLight, directLight );';

interface SpotPatch {
  lines: Map<string, string>;
  /** Lines run after each directional light (the sun) is read, like `lines` for spot lights. */
  dirLines: Map<string, string>;
  uniforms: Record<string, THREE.IUniform>;
}

export function addSpotLine(m: THREE.Material, key: string, line: string, uniforms: Record<string, THREE.IUniform> = {}, dir = false): void {
  if (!(m as THREE.MeshStandardMaterial).isMeshStandardMaterial) return;
  let p = m.userData.spotPatch as SpotPatch | undefined;
  if (p?.lines.has(key) || p?.dirLines.has(key)) return;
  if (!p) {
    const patch: SpotPatch = { lines: new Map(), dirLines: new Map(), uniforms: {} };
    p = patch;
    m.userData.spotPatch = patch;
    const prev = m.onBeforeCompile;
    m.onBeforeCompile = (sh, r) => {
      prev.call(m, sh, r);
      Object.assign(sh.uniforms, patch.uniforms);
      const decl = Object.keys(patch.uniforms).map((u) => `uniform float ${u};\n`).join('');
      sh.fragmentShader = decl + sh.fragmentShader.replace(
        '#include <lights_fragment_begin>',
        THREE.ShaderChunk.lights_fragment_begin
          .replace(SPOT_LINE, `${SPOT_LINE}\n${[...patch.lines.values()].join('\n')}`)
          .replace(DIR_LINE, `${DIR_LINE}\n${[...patch.dirLines.values()].join('\n')}`),
      );
    };
    const base = m.customProgramCacheKey.bind(m);
    m.customProgramCacheKey = () => `${base()}|spot:${[...patch.lines.keys()].join(',')}|dir:${[...patch.dirLines.keys()].join(',')}`;
  }
  (dir ? p.dirLines : p.lines).set(key, line);
  Object.assign(p.uniforms, uniforms);
  m.needsUpdate = true;
}

/**
 * The garage sun's share on car materials (spot light 0 there: the only one casting shadows, so three sorts it
 * first). The garage sets it below 1 while it shows; anything else sets it back to 1, so the same patched
 * materials behave normally in races (where spot 0 is a headlight).
 */
export const sunOnCar = { value: 1 };

/**
 * The race sun's share on car bodies (directional lights). Races set it below 1 (RaceController) and put it back to 1
 * when they end, so the garage and lobby lights (also directional) stay at full strength on the same materials.
 */
export const sunOnCars = { value: 1 };

/**
 * Guard for the 'headlights' lines: headlights (`HEADLIGHT_DECAY`) are the only spots with decay under 1.5 in a race, so other spots (decay 2,
 * such as the Downtown start lights on the grid) keep their full strength on cars, coins and kickers.
 */
export const HEADLIGHT_ONLY = 'if ( spotLight.decay < 1.5 )';

/**
 * Car headlights are marked by this decay (no other light uses it). Every lit material shapes them into a low beam
 * instead of a round cone (user: real headlights throw a wide, flat pattern, not a circle): a sharp, flat top cutoff
 * just under the car's horizon with a small kick-up on the kerb (right) side, most light thrown just under the cutoff
 * so the road reads evenly out to ~35 m, about 30 deg wide either side, and a faint spill above for signs.
 */
export const HEADLIGHT_DECAY = 1.25;

const SPOT_FN = 'void getSpotLightInfo(';
const BEAM_FN = `float headlightBeam( const in vec3 r, const in vec3 f ) {
		vec3 up = normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz );
		float fu = dot( f, up );
		vec3 fh = f - up * fu;
		float lh = length( fh );
		if ( lh < 0.35 ) return 1.0;
		fh /= lh;
		vec3 rt = cross( fh, up );
		float e = degrees( asin( clamp( dot( r, up ), -1.0, 1.0 ) ) - asin( clamp( fu, -1.0, 1.0 ) ) );
		float h = degrees( atan( dot( r, rt ), dot( r, fh ) ) );
		float cut = -1.1 + 0.7 * smoothstep( 2.0, 12.0, h );
		float top = 1.0 - smoothstep( cut - 0.15, cut + 0.15, e );
		float throwGain = 3.0 * pow( 1.4 / max( - e, 1.4 ), 1.5 );
		float w = 30.0;
		float side = 1.0 - smoothstep( w * 0.55, w * 1.25, abs( h ) );
		return ( top * throwGain + 0.05 ) * side;
	}
	`;
const pars = THREE.ShaderChunk.lights_pars_begin;
const loop = THREE.ShaderChunk.lights_fragment_begin;
if (pars.includes(SPOT_FN) && loop.includes(SPOT_LINE)) {
  THREE.ShaderChunk.lights_pars_begin = pars.replace(SPOT_FN, `${BEAM_FN}${SPOT_FN}`);
  // The road meets the beam at a grazing angle (a few degrees far out), so plain diffuse light leaves it nearly black
  // where a real low beam reads brightest; surfaces lit at a shallow angle get part of that back (up to 8x), but only
  // when seen from behind the lamp: looking into the beam the lift mirrored off wet roads into a glare blob.
  THREE.ShaderChunk.lights_fragment_begin = loop.replace(SPOT_LINE, `${SPOT_LINE}
		if ( abs( spotLight.decay - ${HEADLIGHT_DECAY.toFixed(2)} ) < 0.01 ) {
			float beamNl = dot( geometryNormal, directLight.direction );
			float beamLift = clamp( 0.35 / max( beamNl, 0.01 ), 1.0, 8.0 );
			beamLift = mix( 1.0, beamLift, smoothstep( 0.0, 0.6, dot( geometryViewDir, directLight.direction ) ) );
			directLight.color *= headlightBeam( - directLight.direction, - spotLight.direction ) * beamLift;
		}`);
} else console.warn('headlight beam: three spot light chunks changed, beam shape not applied');
