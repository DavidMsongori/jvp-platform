
import React, { useMemo } from "react";
import { geoArea, geoMercator, geoPath } from "d3-geo";
import kenyaCounties from "../../assets/map/Coast-Counties.json";

import "./CoastRegionMap.css";

const COAST_COUNTIES = [
  "Mombasa",
  "Kwale",
  "Kilifi",
  "Tana River",
  "Lamu",
  "Taita Taveta",
];

function normalizeFeature(feature) {
  const area = geoArea(feature);

  if (area <= 2 * Math.PI) {
    return feature;
  }

  const geometry = feature.geometry;

  if (geometry.type === "Polygon") {
    return {
      ...feature,
      geometry: {
        ...geometry,
        coordinates: geometry.coordinates.map((ring) =>
          [...ring].reverse()
        ),
      },
    };
  }

  if (geometry.type === "MultiPolygon") {
    return {
      ...feature,
      geometry: {
        ...geometry,
        coordinates: geometry.coordinates.map((polygon) =>
          polygon.map((ring) => [...ring].reverse())
        ),
      },
    };
  }

  return feature;
}

export default function CoastRegionMap() {
  const paths = useMemo(() => {
    const allCounties = kenyaCounties.features || [];

    const countyFeatures = allCounties
      .filter((feature) => {
        const name = feature.properties?.shapeName
          ?.trim()
          .toLowerCase();

        return COAST_COUNTIES.some(
          (county) => county.toLowerCase() === name
        );
      })
      .map(normalizeFeature);

    const coastRegion = {
      type: "FeatureCollection",
      features: countyFeatures,
    };

    if (!countyFeatures.length) return [];

    const projection = geoMercator().fitSize(
      [600, 650],
      coastRegion
    );

    const pathGenerator = geoPath().projection(projection);

    return countyFeatures.map((feature) => ({
      name: feature.properties.shapeName,
      path: pathGenerator(feature),
    }));
  }, []);

  return (
    <div className="coast-map">
      <svg
        viewBox="0 0 600 650"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Map highlighting the six counties of Kenya's Coast Region"
      >
        {paths.map((county) => (
          <path
            key={county.name}
            d={county.path || ""}
            className="coast-map-county"
          />
        ))}
      </svg>
    </div>
  );
}

