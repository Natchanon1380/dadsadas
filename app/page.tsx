"use client";

import Map, { Source, Layer } from "react-map-gl/maplibre";
import "maplibre-gl/dist/maplibre-gl.css";

import proj4 from "proj4";
import * as turf from "@turf/turf";

// ======================
// Mission 1: Data Cleaning
// ======================

// HQ (Longitude, Latitude)
const HQ: [number, number] = [101.4, 14.44];

// Ranger UTM Zone 47N
const rangerUTM: [number, number] = [769500, 1604500];

// Define projection
proj4.defs(
  "EPSG:32647",
  "+proj=utm +zone=47 +datum=WGS84 +units=m +no_defs"
);

// Convert UTM -> WGS84
const ranger = proj4(
  "EPSG:32647",
  "EPSG:4326",
  rangerUTM
) as [number, number];

// Supply Drop
// แก้จาก [14.4800, 101.4500]
// เป็น [Longitude, Latitude]
const supplyDrop: [number, number] = [101.45, 14.48];

// ======================
// Mission 3: Distance
// ======================

const from = turf.point(HQ);
const to = turf.point(ranger);

const distance = turf.distance(from, to, {
  units: "kilometers",
});

// ======================
// GeoJSON
// ======================

const geojsonData = {
  type: "FeatureCollection",
  features: [
    // HQ
    {
      type: "Feature",
      properties: {
        color: "#2563eb",
        name: "HQ",
      },
      geometry: {
        type: "Point",
        coordinates: HQ,
      },
    },

    // Ranger
    {
      type: "Feature",
      properties: {
        color: "#dc2626",
        name: "Ranger",
      },
      geometry: {
        type: "Point",
        coordinates: ranger,
      },
    },

    // Supply Drop
    {
      type: "Feature",
      properties: {
        color: "#eab308",
        name: "Supply Drop",
      },
      geometry: {
        type: "Point",
        coordinates: supplyDrop,
      },
    },

    // Helicopter Route
    {
      type: "Feature",
      properties: {
        name: "Flight Route",
      },
      geometry: {
        type: "LineString",
        coordinates: [HQ, ranger],
      },
    },
  ],
};

export default function Home() {
  return (
    <div style={{ width: "100vw", height: "100vh" }}>
      {/* Distance Box */}
      <div
        style={{
          position: "absolute",
          top: 20,
          left: 20,
          zIndex: 10,
          backgroundColor: "white",
          padding: "12px 18px",
          borderRadius: "12px",
          fontWeight: "bold",
          boxShadow: "0 4px 10px rgba(0,0,0,0.15)",
        }}
      >
        Distance HQ → Ranger: {distance.toFixed(2)} km
      </div>

      <Map
        initialViewState={{
          longitude: 101.42,
          latitude: 14.45,
          zoom: 10,
        }}
        projection="globe"
        style={{
          width: "100%",
          height: "100%",
        }}
        mapStyle="https://basemaps.cartocdn.com/gl/positron-gl-style/style.json"
      >
        <Source
          id="geojson-data"
          type="geojson"
          data={geojsonData as any}
        >
          {/* Route Line */}
          <Layer
            id="route-line"
            type="line"
            filter={["==", "$type", "LineString"]}
            paint={{
              "line-color": "#000000",
              "line-width": 3,
            }}
          />

          {/* Points */}
          <Layer
            id="points"
            type="circle"
            filter={["==", "$type", "Point"]}
            paint={{
              "circle-radius": 8,
              "circle-color": ["get", "color"],
              "circle-stroke-width": 2,
              "circle-stroke-color": "#ffffff",
            }}
          />
        </Source>
      </Map>
    </div>
  );
}