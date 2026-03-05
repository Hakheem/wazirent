"use client";

import { useEffect, useRef } from "react";

// County coordinates — used as fallback geocoding
const COUNTY_COORDS: Record<string, [number, number]> = {
  "Baringo":         [35.9637,  0.4666],
  "Bomet":           [35.3412, -0.7819],
  "Bungoma":         [34.5615,  0.5695],
  "Busia":           [34.1112,  0.4614],
  "Elgeyo Marakwet": [35.5063,  0.5490],
  "Embu":            [37.4504, -0.5205],
  "Garissa":         [39.6459, -0.4532],
  "Homa Bay":        [34.4571, -0.5273],
  "Isiolo":          [37.5823,  0.3546],
  "Kajiado":         [36.7763, -1.8524],
  "Kakamega":        [34.7527,  0.2827],
  "Kericho":         [35.2863, -0.3688],
  "Kiambu":          [36.8318, -1.1312],
  "Kilifi":          [39.8498, -3.6305],
  "Kirinyaga":       [37.3317, -0.5588],
  "Kisii":           [34.7657, -0.6785],
  "Kisumu":          [34.7519, -0.0917],
  "Kitui":           [38.0168, -1.3667],
  "Kwale":           [39.4521, -4.1734],
  "Laikipia":        [36.7941,  0.3607],
  "Lamu":            [40.9020, -2.2691],
  "Machakos":        [37.2634, -1.5177],
  "Makueni":         [37.6286, -1.8036],
  "Mandera":         [41.8657,  3.9366],
  "Marsabit":        [37.9950,  2.3284],
  "Meru":            [37.6490,  0.0467],
  "Migori":          [34.4726, -1.0634],
  "Mombasa":         [39.6682, -4.0435],
  "Muranga":         [37.0244, -0.7173],
  "Nairobi":         [36.8219, -1.2921],
  "Nakuru":          [36.0667, -0.3031],
  "Nandi":           [35.1232,  0.1836],
  "Narok":           [35.8716, -1.0826],
  "Nyamira":         [34.9366, -0.5637],
  "Nyandarua":       [36.3529, -0.1803],
  "Nyeri":           [36.9478, -0.4167],
  "Pokot":           [35.1181,  1.7437],
  "Samburu":         [37.0667,  1.1167],
  "Siaya":           [34.2422, -0.0607],
  "Taita Taveta":    [38.3574, -3.3165],
  "Tana River":      [40.0167, -1.7000],
  "Tharaka Nithi":   [37.9667, -0.3000],
  "Trans Nzoia":     [34.9500,  1.0500],
  "Turkana":         [35.5960,  3.1145],
  "Uasin Gishu":     [35.2698,  0.5143],
  "Vihiga":          [34.7200,  0.0833],
  "Wajir":           [40.0573,  1.7471],
  "West Pokot":      [35.1181,  1.7437],
};

interface MapViewProps {
  county:  string;
  city:    string;
  address: string;
}

export default function MapView({ county, city, address }: MapViewProps) {
  const mapRef     = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<unknown>(null);

  const coords = COUNTY_COORDS[county] ?? [36.8219, -1.2921]; // default Nairobi
  const [lng, lat] = coords;

  useEffect(() => {
    if (!mapRef.current || mapInstance.current) return;

    const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
    if (!token) return;

    // Dynamically import mapbox-gl to avoid SSR issues
    import("mapbox-gl").then((mapboxgl) => {
      mapboxgl.default.accessToken = token;

      const map = new mapboxgl.default.Map({
        container: mapRef.current!,
        style:     "mapbox://styles/mapbox/dark-v11",
        center:    [lng, lat],
        zoom:      12,
        interactive: true,
      });

      // Gold marker
      const el = document.createElement("div");
      el.style.cssText = `
        width: 18px; height: 18px;
        background: #C9A84C;
        border: 2.5px solid #F0EDE6;
        border-radius: 50%;
        box-shadow: 0 0 0 4px rgba(201,168,76,0.25);
        cursor: default;
      `;

      new mapboxgl.default.Marker({ element: el })
        .setLngLat([lng, lat])
        .setPopup(
          new mapboxgl.default.Popup({ offset: 16, className: "wazi-popup" })
            .setHTML(`<p style="font-size:12px;font-weight:500;color:#F0EDE6;margin:0">${city}, ${county}</p>
                      <p style="font-size:11px;color:#8A8680;margin:4px 0 0">${address}</p>`)
        )
        .addTo(map);

      mapInstance.current = map;
    });

    return () => {
      if (mapInstance.current) {
        (mapInstance.current as { remove: () => void }).remove();
        mapInstance.current = null;
      }
    };
  }, [lng, lat, city, county, address]);

  const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;

  if (!token) {
    return (
      <div className="w-full h-[300px] rounded-[8px] bg-[#141414] border border-white/[0.06]
                      flex items-center justify-center">
        <p className="font-sans text-[12px] text-[#3A3A3A]">
          Add <code className="text-[#C9A84C]">NEXT_PUBLIC_MAPBOX_TOKEN</code> to enable the map.
        </p>
      </div>
    );
  }

  return (
    <>
      {/* Mapbox popup styles */}
      <style>{`
        .wazi-popup .mapboxgl-popup-content {
          background: #141414;
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 6px;
          padding: 10px 14px;
          box-shadow: 0 8px 24px rgba(0,0,0,0.4);
        }
        .wazi-popup .mapboxgl-popup-tip { display: none; }
      `}</style>
      <div ref={mapRef} className="w-full h-[300px] rounded-[8px] overflow-hidden" />
    </>
  );
}

