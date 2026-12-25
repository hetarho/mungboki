import 'leaflet/dist/leaflet.css'
import { useEffect } from 'react'
import { CircleMarker, MapContainer, Polyline, TileLayer, useMap } from 'react-leaflet'
import type { TrackPoint } from '../domain/walk/trackPoint.ts'
import { WALK_CONFIG } from '../domain/walk/walkConfig.ts'
import styles from './RouteMap.module.css'

const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
const ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'

type RouteMapProps = {
  route: readonly TrackPoint[]
  /**
   * Where the phone is now; the map follows it. Left out for a finished walk, whose whole route
   * is shown read-only.
   */
  position?: TrackPoint | null
}

function toLatLng({ latitude, longitude }: TrackPoint): [number, number] {
  return [latitude, longitude]
}

function Follow({ latitude, longitude }: { latitude: number; longitude: number }) {
  const map = useMap()
  useEffect(() => {
    map.setView([latitude, longitude])
  }, [map, latitude, longitude])
  return null
}

export function RouteMap({ route, position }: RouteMapProps) {
  const focus = position ?? route.at(-1)
  // A plain tinted block until there is a place to show.
  if (!focus) return <div className={styles.map} />
  const points = route.map(toLatLng)
  const view =
    position === undefined
      ? {
          bounds: points,
          boundsOptions: {
            padding: [WALK_CONFIG.mapFitPaddingPx, WALK_CONFIG.mapFitPaddingPx] as [number, number],
            maxZoom: WALK_CONFIG.mapZoom,
          },
        }
      : { center: toLatLng(focus), zoom: WALK_CONFIG.mapZoom }
  return (
    // Leaflet times its animated zoom at a fixed 250 ms, longer than our transitions and also under
    // reduced motion, so the map zooms in one step.
    <MapContainer {...view} className={styles.map} zoomAnimation={false}>
      <TileLayer url={TILE_URL} attribution={ATTRIBUTION} />
      <Polyline positions={points} className={styles.route} />
      {position !== undefined && (
        <>
          <CircleMarker
            center={toLatLng(focus)}
            radius={WALK_CONFIG.mapPositionRadiusPx}
            className={styles.position}
          />
          <Follow latitude={focus.latitude} longitude={focus.longitude} />
        </>
      )}
    </MapContainer>
  )
}
