import 'leaflet/dist/leaflet.css'
import { useEffect } from 'react'
import { CircleMarker, MapContainer, Polyline, TileLayer, useMap } from 'react-leaflet'
import { unwrapRoute } from '../domain/walk/longitude.ts'
import type { TrackPoint } from '../domain/walk/trackPoint.ts'
import { WALK_CONFIG } from '../domain/walk/walkConfig.ts'
import styles from './RouteMap.module.css'

const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
const ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'

type RouteMapProps = {
  route: readonly TrackPoint[]
  /** More finished routes, each drawn as a line of its own. The map is fitted to all of them. */
  otherRoutes?: readonly (readonly TrackPoint[])[]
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

export function RouteMap({ route, otherRoutes = [], position }: RouteMapProps) {
  const focus = position ?? route.at(-1)
  // A plain tinted block until there is a place to show.
  if (!focus) return <div className={styles.map} />
  const lines = [route, ...otherRoutes].map((line) =>
    unwrapRoute(line, focus.longitude).map(toLatLng),
  )
  const view =
    position === undefined
      ? {
          bounds: lines.flat(),
          boundsOptions: {
            padding: [WALK_CONFIG.mapFitPaddingPx, WALK_CONFIG.mapFitPaddingPx] as [number, number],
            maxZoom: WALK_CONFIG.mapZoom,
          },
        }
      : { center: toLatLng(focus), zoom: WALK_CONFIG.mapZoom }
  return (
    <MapContainer {...view} className={styles.map}>
      <TileLayer url={TILE_URL} attribution={ATTRIBUTION} />
      <Polyline positions={lines} className={styles.route} />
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
